-- A new 30-day license must not inherit the previous Power expiration.
-- Upgrades retain the existing per-Power policy. Existing purchases are untouched.
CREATE OR REPLACE FUNCTION public.checkout_settle_nowpayments(
  p_order_id uuid,p_payment_id text,p_provider_state text,p_actual_paid numeric,
  p_pay_currency text,p_price_cents integer,p_pay_address text
) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_order public.nowpayments_checkout_orders; v_license public.licenses;
  v_ent public.client_entitlements; v_current_powers integer[];
  v_user_id uuid; v_license_id uuid; v_upgrade boolean;
BEGIN
  SELECT user_id INTO v_user_id FROM public.nowpayments_checkout_orders WHERE id=p_order_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'order missing' USING ERRCODE='P0002'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('checkout:'||v_user_id::text,0));
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user_id::text,0));
  SELECT * INTO v_order FROM public.nowpayments_checkout_orders WHERE id=p_order_id FOR UPDATE;
  IF v_order.provider_payment_id IS DISTINCT FROM p_payment_id OR p_payment_id IS NULL OR
     p_provider_state IS DISTINCT FROM 'finished' OR
     v_order.pay_currency IS DISTINCT FROM p_pay_currency OR v_order.price_cents IS DISTINCT FROM p_price_cents OR
     v_order.pay_address IS DISTINCT FROM p_pay_address OR
     p_actual_paid IS NULL OR p_actual_paid='NaN'::numeric OR p_actual_paid='Infinity'::numeric OR
     v_order.pay_amount IS NULL OR p_actual_paid<v_order.pay_amount OR scale(p_actual_paid)>30
  THEN RAISE EXCEPTION 'provider payment does not match' USING ERRCODE='22023'; END IF;
  IF v_order.state='activated' THEN RETURN false; END IF;
  IF v_order.state<>'pending' THEN RAISE EXCEPTION 'order requires review' USING ERRCODE='22023'; END IF;
  v_upgrade:=v_order.pricing_version LIKE '%-upgrade';
  SELECT * INTO v_license FROM public.licenses WHERE user_id=v_user_id AND status='active'
    AND starts_at<=now() AND (expires_at IS NULL OR expires_at>now()) FOR UPDATE;
  IF v_upgrade THEN
    IF NOT FOUND THEN RAISE EXCEPTION 'upgrade license expired' USING ERRCODE='23505'; END IF;
    v_license_id:=v_license.id;
    SELECT * INTO v_ent FROM public.client_entitlements WHERE user_id=v_user_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'missing entitlements' USING ERRCODE='P0002'; END IF;
    v_current_powers:=CASE WHEN v_ent.powers_expires_at IS NULL OR v_ent.powers_expires_at>now() THEN v_ent.powers ELSE '{}'::integer[] END;
    IF NOT (v_ent.networks <@ v_order.networks) OR NOT (v_current_powers <@ v_order.powers) OR
      cardinality(v_order.networks)-cardinality(v_ent.networks)+cardinality(v_order.powers)-cardinality(v_current_powers)<>1
    THEN RAISE EXCEPTION 'paid upgrade conflicts with current license' USING ERRCODE='23505'; END IF;
    UPDATE public.client_entitlements SET networks=v_order.networks,powers=v_order.powers,
      powers_expires_at=CASE WHEN cardinality(v_order.powers)>cardinality(v_current_powers) THEN now()+interval '30 days' ELSE powers_expires_at END,
      updated_by=NULL WHERE user_id=v_user_id;
  ELSE
    IF FOUND THEN RAISE EXCEPTION 'existing active license requires review' USING ERRCODE='23505'; END IF;
    UPDATE public.licenses SET status='expired' WHERE user_id=v_user_id AND status='active' AND expires_at<=now();
    INSERT INTO public.client_entitlements(user_id,networks,powers,powers_expires_at,updated_by)
      VALUES(v_user_id,v_order.networks,v_order.powers,
        CASE WHEN cardinality(v_order.powers)>0 THEN now()+interval '30 days' ELSE NULL END,NULL)
      ON CONFLICT(user_id) DO UPDATE SET networks=excluded.networks,powers=excluded.powers,
        powers_expires_at=excluded.powers_expires_at,updated_by=NULL;
    INSERT INTO public.licenses(user_id,status,starts_at,expires_at)
      VALUES(v_user_id,'active',now(),now()+interval '30 days') RETURNING id INTO v_license_id;
  END IF;
  UPDATE public.nowpayments_checkout_orders SET state='activated',provider_status='finished',actual_paid=p_actual_paid,activated_at=now() WHERE id=p_order_id;
  INSERT INTO public.admin_config_audit(actor_user_id,client_user_id,action,details)
    VALUES(NULL,v_user_id,CASE WHEN v_upgrade THEN 'nowpayments_simulator_upgrade' ELSE 'nowpayments_simulator_activation' END,
      jsonb_build_object('order_id',v_order.id,'license_id',v_license_id,'provider_payment_id',v_order.provider_payment_id,
       'consent_version',v_order.consent_version,'networks',v_order.networks,'powers',v_order.powers));
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.checkout_settle_nowpayments(uuid,text,text,numeric,text,integer,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_settle_nowpayments(uuid,text,text,numeric,text,integer,text) TO service_role;
