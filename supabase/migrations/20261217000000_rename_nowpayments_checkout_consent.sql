-- Replace the historical simulator-labelled checkout consent with a neutral
-- protocol version. Existing rows retain their original audit value.
ALTER TABLE public.nowpayments_checkout_orders
  DROP CONSTRAINT IF EXISTS nowpayments_checkout_orders_consent_version_check;

ALTER TABLE public.nowpayments_checkout_orders
  ADD CONSTRAINT nowpayments_checkout_orders_consent_version_check
  CHECK (consent_version IN ('simulator-no-earnings-v1', 'nowpayments-checkout-v1'));

CREATE OR REPLACE FUNCTION public.checkout_reserve_nowpayments(
  p_user_id uuid, p_networks text[], p_powers integer[],
  p_price_cents integer, p_renewal_cents integer, p_pricing_version text,
  p_pay_currency text, p_consent_version text
) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_order public.nowpayments_checkout_orders;
  v_networks text[]; v_powers integer[]; v_current_powers integer[];
  v_ent public.client_entitlements; v_upgrade boolean;
BEGIN
  IF p_user_id IS NULL OR p_consent_version IS DISTINCT FROM 'nowpayments-checkout-v1' OR
     p_price_cents IS NULL OR p_price_cents NOT BETWEEN 1 AND 10000000 OR
     p_renewal_cents IS NULL OR p_renewal_cents NOT BETWEEN 1 AND 10000000 OR
     p_pricing_version IS NULL OR length(p_pricing_version) NOT BETWEEN 1 AND 80 OR
     p_pay_currency IS NULL OR p_pay_currency NOT IN ('btc','eth','usdtbsc','usdttrc20','usdterc20')
  THEN RAISE EXCEPTION 'invalid provider order' USING ERRCODE='22023'; END IF;
  v_networks:=public.normalize_networks(p_networks); v_powers:=public.normalize_powers(p_powers);
  IF cardinality(v_networks)<1 THEN RAISE EXCEPTION 'no network' USING ERRCODE='22023'; END IF;
  v_upgrade:=p_pricing_version LIKE '%-upgrade';
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('checkout:'||p_user_id::text,0));

  SELECT * INTO v_order FROM public.nowpayments_checkout_orders
    WHERE user_id=p_user_id AND state IN ('creating','pending','review') FOR UPDATE;
  IF FOUND THEN
    IF v_order.networks=v_networks AND v_order.powers=v_powers AND
       v_order.price_cents=p_price_cents AND v_order.renewal_cents=p_renewal_cents AND
       v_order.pricing_version=p_pricing_version AND v_order.pay_currency=p_pay_currency
    THEN RETURN jsonb_build_object('created',false,'order',to_jsonb(v_order)); END IF;
    RAISE EXCEPTION 'existing NOWPayments order' USING ERRCODE='23505';
  END IF;
  IF EXISTS(SELECT 1 FROM public.crypto_checkout_orders WHERE user_id=p_user_id AND
    (status IN ('detected','confirmed','activating','review') OR (status='awaiting_payment' AND expires_at>now())))
    OR EXISTS(SELECT 1 FROM public.crypto_tron_orders WHERE user_id=p_user_id AND
    (status='review' OR (status='awaiting_payment' AND expires_at>now())))
  THEN RAISE EXCEPTION 'another checkout in progress' USING ERRCODE='23505'; END IF;
  IF ((SELECT count(*) FROM public.crypto_checkout_orders WHERE user_id=p_user_id AND created_at>now()-interval '24 hours') +
      (SELECT count(*) FROM public.crypto_tron_orders WHERE user_id=p_user_id AND created_at>now()-interval '24 hours') +
      (SELECT count(*) FROM public.nowpayments_checkout_orders WHERE user_id=p_user_id AND created_at>now()-interval '24 hours'))>=3
  THEN RAISE EXCEPTION 'checkout rate limit' USING ERRCODE='54000'; END IF;
  IF p_pricing_version LIKE '%-welcome' AND (
    EXISTS(SELECT 1 FROM public.crypto_checkout_orders WHERE user_id=p_user_id AND status='activated' AND pricing_version LIKE '%-welcome')
    OR EXISTS(SELECT 1 FROM public.crypto_tron_orders WHERE user_id=p_user_id AND status='activated' AND pricing_version LIKE '%-welcome')
    OR EXISTS(SELECT 1 FROM public.nowpayments_checkout_orders WHERE user_id=p_user_id AND state='activated' AND pricing_version LIKE '%-welcome'))
  THEN RAISE EXCEPTION 'welcome already consumed' USING ERRCODE='23505'; END IF;

  IF v_upgrade THEN
    IF NOT EXISTS(SELECT 1 FROM public.licenses WHERE user_id=p_user_id AND status='active' AND starts_at<=now() AND (expires_at IS NULL OR expires_at>now()))
    THEN RAISE EXCEPTION 'active license required' USING ERRCODE='23505'; END IF;
    SELECT * INTO v_ent FROM public.client_entitlements WHERE user_id=p_user_id FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'missing entitlements' USING ERRCODE='P0002'; END IF;
    v_current_powers:=CASE WHEN v_ent.powers_expires_at IS NULL OR v_ent.powers_expires_at>now() THEN v_ent.powers ELSE '{}'::integer[] END;
    IF NOT (v_ent.networks <@ v_networks) OR NOT (v_current_powers <@ v_powers) OR
      cardinality(v_networks)-cardinality(v_ent.networks)+cardinality(v_powers)-cardinality(v_current_powers)<>1
    THEN RAISE EXCEPTION 'upgrade does not add exactly one entitlement' USING ERRCODE='22023'; END IF;
  ELSIF EXISTS(SELECT 1 FROM public.licenses WHERE user_id=p_user_id AND status='active' AND (expires_at IS NULL OR expires_at>now()))
  THEN RAISE EXCEPTION 'active license exists' USING ERRCODE='23505'; END IF;

  INSERT INTO public.nowpayments_checkout_orders
    (user_id,networks,powers,price_cents,renewal_cents,pricing_version,pay_currency,consent_version)
  VALUES(p_user_id,v_networks,v_powers,p_price_cents,p_renewal_cents,p_pricing_version,p_pay_currency,p_consent_version)
  RETURNING * INTO v_order;
  RETURN jsonb_build_object('created',true,'order',to_jsonb(v_order));
END; $$;

REVOKE ALL ON FUNCTION public.checkout_reserve_nowpayments(uuid,text[],integer[],integer,integer,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_reserve_nowpayments(uuid,text[],integer[],integer,integer,text,text,text) TO service_role;
