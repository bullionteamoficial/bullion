-- Development candidate. Do not apply to production unless the transparent simulator
-- checkout, provider authentication, reconciliation, and end-to-end tests are complete.
CREATE TABLE public.nowpayments_checkout_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  networks text[] NOT NULL CHECK (cardinality(networks) BETWEEN 1 AND 6),
  powers integer[] NOT NULL DEFAULT '{}',
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 1 AND 10000000),
  renewal_cents integer NOT NULL CHECK (renewal_cents BETWEEN 1 AND 10000000),
  pricing_version text NOT NULL CHECK (length(pricing_version) BETWEEN 1 AND 80),
  pay_currency text NOT NULL CHECK (pay_currency IN ('btc','eth','usdtbsc','usdttrc20','usdterc20')),
  consent_version text NOT NULL CHECK (consent_version = 'simulator-no-earnings-v1'),
  consent_at timestamptz NOT NULL DEFAULT now(),
  state text NOT NULL DEFAULT 'creating' CHECK (state IN ('creating','pending','review','expired','activated','refunded')),
  provider_status text CHECK (provider_status IN ('waiting','confirming','confirmed','sending','partially_paid','finished','failed','expired','refunded')),
  last_checked_at timestamptz,
  provider_payment_id text UNIQUE CHECK (provider_payment_id ~ '^[1-9][0-9]{0,23}$'),
  pay_address text CHECK (pay_address ~ '^[a-zA-Z0-9]{12,200}$'),
  pay_extra_id text CHECK (length(pay_extra_id) <= 200),
  pay_amount numeric(60,30) CHECK (pay_amount > 0),
  actual_paid numeric(60,30) CHECK (actual_paid >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  activated_at timestamptz,
  CHECK (state NOT IN ('pending','activated') OR (provider_payment_id IS NOT NULL AND pay_address IS NOT NULL AND pay_amount IS NOT NULL)),
  CHECK (state <> 'activated' OR (activated_at IS NOT NULL AND actual_paid >= pay_amount))
);
ALTER TABLE public.nowpayments_checkout_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.nowpayments_checkout_orders FROM PUBLIC, anon, authenticated;
GRANT SELECT,INSERT,UPDATE ON public.nowpayments_checkout_orders TO service_role;
CREATE UNIQUE INDEX nowpayments_checkout_one_open_per_user
  ON public.nowpayments_checkout_orders(user_id) WHERE state IN ('creating','pending','review');
CREATE INDEX nowpayments_checkout_history ON public.nowpayments_checkout_orders(user_id,created_at DESC);

-- The two existing checkout methods already use this advisory lock. The extra
-- guard protects against overlapping purchases without modifying their payment logic.
CREATE FUNCTION public.checkout_guard_nowpayments_overlap()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('checkout:'||NEW.user_id::text,0));
  IF EXISTS (SELECT 1 FROM public.nowpayments_checkout_orders
    WHERE user_id=NEW.user_id AND state IN ('creating','pending','review'))
  THEN RAISE EXCEPTION 'NOWPayments checkout in progress' USING ERRCODE='23505'; END IF;
  IF NEW.pricing_version LIKE '%-welcome' AND EXISTS (
    SELECT 1 FROM public.nowpayments_checkout_orders WHERE user_id=NEW.user_id
    AND state='activated' AND pricing_version LIKE '%-welcome')
  THEN RAISE EXCEPTION 'welcome already consumed' USING ERRCODE='23505'; END IF;
  RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.checkout_guard_nowpayments_overlap() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_guard_nowpayments_overlap() TO service_role;
CREATE TRIGGER checkout_guard_nowpayments_bep20 BEFORE INSERT ON public.crypto_checkout_orders
FOR EACH ROW EXECUTE FUNCTION public.checkout_guard_nowpayments_overlap();
CREATE TRIGGER checkout_guard_nowpayments_tron BEFORE INSERT ON public.crypto_tron_orders
FOR EACH ROW EXECUTE FUNCTION public.checkout_guard_nowpayments_overlap();

-- Trusted server validates the actual price using commercialSnapshot/quoteUpgrade.
-- The first reservation is the sole authorization to call the provider. An
-- ambiguous timeout leaves a creating row; the caller MUST reconcile before retrying.
CREATE FUNCTION public.checkout_reserve_nowpayments(
  p_user_id uuid, p_networks text[], p_powers integer[],
  p_price_cents integer, p_renewal_cents integer, p_pricing_version text,
  p_pay_currency text, p_consent_version text
) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_order public.nowpayments_checkout_orders;
  v_networks text[]; v_powers integer[]; v_current_powers integer[];
  v_ent public.client_entitlements; v_upgrade boolean;
BEGIN
  IF p_user_id IS NULL OR p_consent_version IS DISTINCT FROM 'simulator-no-earnings-v1' OR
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

CREATE FUNCTION public.checkout_bind_nowpayments(
  p_order_id uuid, p_payment_id text, p_pay_address text, p_pay_amount numeric, p_extra_id text
) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE v_order public.nowpayments_checkout_orders;
BEGIN
  IF p_payment_id IS NULL OR p_payment_id !~ '^[1-9][0-9]{0,23}$' OR
     p_pay_address IS NULL OR p_pay_address !~ '^[a-zA-Z0-9]{12,200}$' OR
     p_pay_amount IS NULL OR p_pay_amount<=0 OR p_pay_amount IN ('NaN'::numeric,'Infinity'::numeric) OR
     scale(p_pay_amount)>30 OR length(p_extra_id)>200
  THEN RAISE EXCEPTION 'invalid provider binding' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_order FROM public.nowpayments_checkout_orders WHERE id=p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'order missing' USING ERRCODE='P0002'; END IF;
  IF v_order.state='pending' AND v_order.provider_payment_id=p_payment_id AND
     v_order.pay_address=p_pay_address AND v_order.pay_amount=p_pay_amount AND
     v_order.pay_extra_id IS NOT DISTINCT FROM p_extra_id THEN RETURN false; END IF;
  IF v_order.state<>'creating' THEN RAISE EXCEPTION 'order already bound or closed' USING ERRCODE='23505'; END IF;
  UPDATE public.nowpayments_checkout_orders SET state='pending',provider_status='waiting',provider_payment_id=p_payment_id,
    pay_address=p_pay_address,pay_amount=p_pay_amount,pay_extra_id=p_extra_id WHERE id=p_order_id;
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.checkout_bind_nowpayments(uuid,text,text,numeric,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_bind_nowpayments(uuid,text,text,numeric,text) TO service_role;

-- Test-only settlement contract. The API caller MUST query the authoritative provider
-- using merchant credentials, match order/payment/price/address/currency, and verify the
-- signed notification or authenticated status check. No fabricated blockchain receipt.
CREATE FUNCTION public.checkout_settle_nowpayments(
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
    INSERT INTO public.client_entitlements(user_id,networks,powers,updated_by)
      VALUES(v_user_id,v_order.networks,v_order.powers,NULL)
      ON CONFLICT(user_id) DO UPDATE SET networks=excluded.networks,powers=excluded.powers,updated_by=NULL;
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

-- Record only an authoritative, matched provider observation. A partial/failed
-- payment is never used to activate a license; it requires reconciliation.
CREATE FUNCTION public.checkout_note_nowpayments(
  p_order_id uuid,p_payment_id text,p_provider_state text,p_actual_paid numeric
) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE v_order public.nowpayments_checkout_orders;
BEGIN
  IF p_payment_id IS NULL OR p_provider_state IS NULL OR p_provider_state NOT IN
    ('waiting','confirming','confirmed','sending','partially_paid','finished','failed','expired','refunded') OR
    p_actual_paid IS NULL OR p_actual_paid<0 OR p_actual_paid IN ('NaN'::numeric,'Infinity'::numeric) OR scale(p_actual_paid)>30
  THEN RAISE EXCEPTION 'invalid provider observation' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_order FROM public.nowpayments_checkout_orders WHERE id=p_order_id FOR UPDATE;
  IF NOT FOUND OR v_order.provider_payment_id IS DISTINCT FROM p_payment_id THEN
    RAISE EXCEPTION 'unmatched provider observation' USING ERRCODE='22023';
  END IF;
  IF v_order.state='activated' THEN
    -- Preserve the fulfilled receipt and flag refund for operator review, without
    -- silently revoking a paid license or treating the welcome promotion as unused.
    IF p_provider_state='refunded' AND v_order.provider_status IS DISTINCT FROM 'refunded' THEN
      UPDATE public.nowpayments_checkout_orders SET provider_status='refunded' WHERE id=p_order_id;
      INSERT INTO public.admin_config_audit(actor_user_id,client_user_id,action,details)
        VALUES(NULL,v_order.user_id,'nowpayments_simulator_refund_review',jsonb_build_object('order_id',v_order.id));
    END IF;
    RETURN false;
  END IF;
  IF v_order.state<>'pending' THEN RETURN false; END IF;
  UPDATE public.nowpayments_checkout_orders SET provider_status=p_provider_state,actual_paid=p_actual_paid,
    state=CASE
      WHEN p_provider_state IN ('finished','failed','refunded') THEN 'review'
      WHEN p_provider_state='expired' AND p_actual_paid=0 THEN 'expired'
      WHEN p_provider_state='expired' THEN 'review'
      ELSE state END
  WHERE id=p_order_id;
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.checkout_note_nowpayments(uuid,text,text,numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_note_nowpayments(uuid,text,text,numeric) TO service_role;
