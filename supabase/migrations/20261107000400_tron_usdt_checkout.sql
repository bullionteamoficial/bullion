-- USDT TRC20 addition; private, additive, disabled until mainnet confirmation.
-- Existing BEP20 orders, wallets, scanner and payment receipts are untouched.
ALTER TABLE public.crypto_payment_receivers_v2 ADD COLUMN IF NOT EXISTS last_allocated_at timestamptz;
INSERT INTO public.crypto_payment_receivers_v2 (payment_method_id,address,label,is_enabled)
VALUES
 ('usdt-trc20','TSwArGQ4PcX63PXTsHF2RRbMdd7ccKnM4S','BULLION TRON #1',false),
 ('usdt-trc20','TTuhEmLLSHuWtq48NQDmE2bvTSaHuEaAAt','BULLION TRON #2',false),
 ('usdt-trc20','TP6C8ooCLbSP3ZB1TDkgKGCetSEhQqgjkM','BULLION TRON #3',false)
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS public.crypto_tron_orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 receiver_id uuid NOT NULL REFERENCES public.crypto_payment_receivers_v2(id) ON DELETE RESTRICT,
 networks text[] NOT NULL CHECK (cardinality(networks) BETWEEN 1 AND 6),
 powers integer[] NOT NULL DEFAULT '{}',
 amount_usdt numeric(18,6) NOT NULL CHECK(amount_usdt > 0 AND amount_usdt <= 100000),
 base_price_usd numeric(10,2) NOT NULL CHECK(base_price_usd > 0),
 renewal_usd numeric(10,2) NOT NULL CHECK(renewal_usd >= 0),
 pricing_version text NOT NULL,
 status text NOT NULL DEFAULT 'awaiting_payment' CHECK(status IN ('awaiting_payment','activated','expired','review','cancelled')),
 tx_hash text CHECK (tx_hash IS NULL OR tx_hash ~ '^[0-9a-f]{64}$'),
 paid_at timestamptz,
 activated_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT (now()+interval '30 minutes'),
 CONSTRAINT tron_activated_requires_receipt CHECK(status <> 'activated' OR (paid_at IS NOT NULL AND activated_at IS NOT NULL AND tx_hash IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS tron_one_open_per_receiver
 ON public.crypto_tron_orders(receiver_id) WHERE status IN ('awaiting_payment','review');
CREATE UNIQUE INDEX IF NOT EXISTS tron_one_open_per_user
 ON public.crypto_tron_orders(user_id) WHERE status = 'awaiting_payment';
CREATE INDEX IF NOT EXISTS tron_orders_scanner_due_idx
 ON public.crypto_tron_orders(status,created_at) WHERE status IN ('awaiting_payment','expired');
CREATE INDEX IF NOT EXISTS tron_orders_user_idx ON public.crypto_tron_orders(user_id,created_at DESC);

CREATE TABLE IF NOT EXISTS public.crypto_tron_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 order_id uuid NOT NULL REFERENCES public.crypto_tron_orders(id) ON DELETE RESTRICT,
 tx_hash text NOT NULL CHECK(tx_hash ~ '^[0-9a-f]{64}$'),
 log_index integer NOT NULL CHECK(log_index >= 0),
 block_number bigint NOT NULL CHECK(block_number > 0),
 amount_raw numeric(78,0) NOT NULL CHECK(amount_raw > 0),
 observed_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(tx_hash,log_index)
);

ALTER TABLE public.crypto_tron_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crypto_tron_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.crypto_tron_orders FROM public,anon,authenticated;
REVOKE ALL ON public.crypto_tron_events FROM public,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.crypto_tron_orders TO service_role;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.crypto_tron_events TO service_role;
-- Never expose client write APIs to the checkout ledger.

CREATE OR REPLACE FUNCTION public.checkout_create_tron_order(
 p_user_id uuid, p_networks text[], p_powers integer[],
 p_amount numeric, p_renewal numeric, p_pricing_version text
) RETURNS public.crypto_tron_orders
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 v_receiver public.crypto_payment_receivers_v2;
 v_order public.crypto_tron_orders;
 v_networks text[];
 v_powers integer[];
 v_amount numeric(18,6);
 v_suffix integer;
BEGIN
 IF p_user_id IS NULL OR p_amount IS NULL OR p_amount <= 0 OR p_amount > 100000 OR
    p_renewal IS NULL OR p_renewal < 0 OR p_renewal > 100000 OR
    p_pricing_version IS NULL OR length(p_pricing_version)>80
 THEN RAISE EXCEPTION 'invalid tron payment quote' USING errcode='22023'; END IF;
 v_networks := public.normalize_networks(p_networks);
 v_powers := public.normalize_powers(p_powers);
 IF cardinality(v_networks)<1 THEN RAISE EXCEPTION 'invalid networks' USING errcode='22023'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('checkout:'||p_user_id::text,0));
 SELECT * INTO v_order FROM public.crypto_tron_orders
  WHERE user_id=p_user_id AND status='awaiting_payment' FOR UPDATE;
 IF FOUND THEN
   IF v_order.expires_at>now() THEN
     IF v_order.networks=v_networks AND v_order.powers=v_powers AND
        v_order.base_price_usd=p_amount AND v_order.pricing_version=p_pricing_version
     THEN RETURN v_order; END IF;
     RAISE EXCEPTION 'existing tron checkout' USING errcode='23505';
   ELSE
     UPDATE public.crypto_tron_orders SET status='expired' WHERE id=v_order.id;
   END IF;
 END IF;
 IF EXISTS(SELECT 1 FROM public.crypto_checkout_orders
     WHERE user_id=p_user_id AND (status IN ('detected','confirmed','activating','review')
           OR (status='awaiting_payment' AND expires_at>now())))
 THEN RAISE EXCEPTION 'another blockchain checkout is open' USING errcode='23505'; END IF;
 IF EXISTS(SELECT 1 FROM public.crypto_tron_orders WHERE user_id=p_user_id AND status='review')
 THEN RAISE EXCEPTION 'previous tron payment needs review' USING errcode='23505'; END IF;
 IF EXISTS(SELECT 1 FROM public.licenses
     WHERE user_id=p_user_id AND status='active' AND (expires_at IS NULL OR expires_at>now()))
 THEN RAISE EXCEPTION 'active license cannot create first-month checkout' USING errcode='23505'; END IF;
 IF (SELECT count(*) FROM public.crypto_tron_orders WHERE user_id=p_user_id
        AND created_at>now()-interval '24 hours') +
    (SELECT count(*) FROM public.crypto_checkout_orders WHERE user_id=p_user_id
        AND created_at>now()-interval '24 hours') >= 3
 THEN RAISE EXCEPTION 'checkout rate limit' USING errcode='54000'; END IF;
 IF p_pricing_version LIKE '%-welcome' AND
   (EXISTS(SELECT 1 FROM public.crypto_tron_orders WHERE user_id=p_user_id
      AND status='activated' AND pricing_version LIKE '%-welcome')
    OR EXISTS(SELECT 1 FROM public.crypto_checkout_orders WHERE user_id=p_user_id
      AND status='activated' AND pricing_version LIKE '%-welcome'))
 THEN RAISE EXCEPTION 'welcome already consumed' USING errcode='23505'; END IF;
 -- Expired addresses remain reserved during late-payment reconciliation.
 SELECT * INTO v_receiver FROM public.crypto_payment_receivers_v2 a
  WHERE a.payment_method_id='usdt-trc20' AND a.is_enabled
    AND EXISTS(SELECT 1 FROM public.crypto_payment_methods_v2 m
      WHERE m.id=a.payment_method_id AND m.is_enabled)
    AND NOT EXISTS(SELECT 1 FROM public.crypto_tron_orders o
      WHERE o.receiver_id=a.id
        AND (o.status IN ('awaiting_payment','review')
            OR (o.status='expired' AND o.expires_at>now()-interval '72 hours')))
  ORDER BY a.last_allocated_at NULLS FIRST,a.created_at,a.id LIMIT 1 FOR UPDATE SKIP LOCKED;
 IF NOT FOUND THEN RAISE EXCEPTION 'no available TRON receive address' USING errcode='P0002'; END IF;
 FOR v_suffix IN 1..99 LOOP
   IF NOT EXISTS(SELECT 1 FROM public.crypto_tron_orders
     WHERE receiver_id=v_receiver.id AND amount_usdt=p_amount+(v_suffix::numeric/100))
   THEN v_amount :=p_amount+(v_suffix::numeric/100);EXIT;END IF;
 END LOOP;
 IF v_amount IS NULL THEN RAISE EXCEPTION 'quote amount exhausted' USING errcode='P0002'; END IF;
 UPDATE public.crypto_payment_receivers_v2 SET last_allocated_at=now() WHERE id=v_receiver.id;
 INSERT INTO public.crypto_tron_orders(user_id,receiver_id,networks,powers,amount_usdt,
  base_price_usd,renewal_usd,pricing_version)
 VALUES(p_user_id,v_receiver.id,v_networks,v_powers,v_amount,p_amount,p_renewal,p_pricing_version)
 RETURNING * INTO v_order;
 RETURN v_order;
END;$$;
REVOKE ALL ON FUNCTION public.checkout_create_tron_order(uuid,text[],integer[],numeric,numeric,text)
 FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_create_tron_order(uuid,text[],integer[],numeric,numeric,text)
 TO service_role;

-- This is only a persistence/activation boundary; the trusted monitor must
-- check TRON solidity receipt, successful execution, exact USDT contract/recipient/
-- amount/log, unique event, and on-chain block timestamp BEFORE invoking it.
CREATE OR REPLACE FUNCTION public.checkout_settle_verified_tron(
 p_order_id uuid, p_tx_hash text, p_log_index integer,
 p_block_number bigint, p_amount_raw numeric, p_block_time timestamptz
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE
 v_order public.crypto_tron_orders;
 v_license uuid;
 v_existing public.licenses;
BEGIN
 SELECT * INTO v_order FROM public.crypto_tron_orders WHERE id=p_order_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'TRON order not found' USING errcode='P0002'; END IF;
 IF v_order.status='activated' THEN
   IF v_order.tx_hash=p_tx_hash THEN RETURN false; END IF;
   RAISE EXCEPTION 'TRON order already settled' USING errcode='23505';
 END IF;
 IF v_order.status NOT IN ('awaiting_payment','expired') OR
    now()>v_order.expires_at+interval '72 hours' OR
    p_block_time IS NULL OR p_block_time<v_order.created_at OR p_block_time>v_order.expires_at OR
    p_tx_hash !~ '^[0-9a-f]{64}$' OR
    p_log_index IS NULL OR p_log_index<0 OR p_block_number IS NULL OR p_block_number<=0 OR
    p_amount_raw IS NULL OR p_amount_raw <> v_order.amount_usdt * 1000000 OR
    NOT EXISTS(SELECT 1 FROM public.crypto_payment_receivers_v2
      WHERE id=v_order.receiver_id AND payment_method_id='usdt-trc20')
 THEN RAISE EXCEPTION 'TRON payment ineligible' USING errcode='22023'; END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_order.user_id::text,0));
 SELECT * INTO v_existing FROM public.licenses
  WHERE user_id=v_order.user_id AND status='active' FOR UPDATE;
 IF FOUND AND (v_existing.expires_at IS NULL OR v_existing.expires_at>now()) THEN
  RAISE EXCEPTION 'client already has active license' USING errcode='23505';
 END IF;
 IF FOUND THEN UPDATE public.licenses SET status='expired' WHERE id=v_existing.id; END IF;
 INSERT INTO public.crypto_tron_events(order_id,tx_hash,log_index,block_number,amount_raw)
 VALUES(v_order.id,p_tx_hash,p_log_index,p_block_number,p_amount_raw);
 INSERT INTO public.client_entitlements(user_id,networks,powers,updated_by)
 VALUES(v_order.user_id,public.normalize_networks(v_order.networks),
  public.normalize_powers(v_order.powers),null)
 ON CONFLICT(user_id) DO UPDATE
 SET networks=excluded.networks,powers=excluded.powers,updated_by=null;
 INSERT INTO public.licenses(user_id,status,starts_at,expires_at)
 VALUES(v_order.user_id,'active',now(),now()+interval '30 days')
 RETURNING id INTO v_license;
 UPDATE public.crypto_tron_orders SET status='activated',
  tx_hash=p_tx_hash,paid_at=now(),activated_at=now() WHERE id=v_order.id;
 INSERT INTO public.admin_config_audit(actor_user_id,client_user_id,action,details)
 VALUES(null,v_order.user_id,'tron_checkout_automatic_activation',
  jsonb_build_object('order_id',v_order.id,'license_id',v_license,
   'tx_hash',p_tx_hash,'network','TRON','asset','USDT'));
 RETURN true;
END;$$;
REVOKE ALL ON FUNCTION public.checkout_settle_verified_tron(uuid,text,integer,bigint,numeric,timestamptz)
 FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_settle_verified_tron(uuid,text,integer,bigint,numeric,timestamptz)
 TO service_role;

-- Preserve one active payment across chains, even when the legacy BEP20 RPC is called.
CREATE OR REPLACE FUNCTION public.checkout_prevent_cross_chain_overlap()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=''
AS $$
BEGIN
 IF TG_TABLE_NAME='crypto_tron_orders' THEN
  IF EXISTS(SELECT 1 FROM public.crypto_checkout_orders
    WHERE user_id=NEW.user_id
      AND (status IN ('detected','confirmed','activating','review')
        OR (status='awaiting_payment' AND expires_at>now())))
  THEN RAISE EXCEPTION 'existing BEP20 order' USING errcode='23505'; END IF;
 ELSIF TG_TABLE_NAME='crypto_checkout_orders' THEN
  IF NEW.pricing_version LIKE '%-welcome' AND EXISTS (
    SELECT 1 FROM public.crypto_tron_orders
    WHERE user_id=NEW.user_id AND status='activated' AND pricing_version LIKE '%-welcome')
  THEN RAISE EXCEPTION 'Welcome already used via TRON' USING errcode='23505'; END IF;
  IF EXISTS(SELECT 1 FROM public.crypto_tron_orders
    WHERE user_id=NEW.user_id AND (status='review'
      OR (status='awaiting_payment' AND expires_at>now())))
  THEN RAISE EXCEPTION 'existing TRON order' USING errcode='23505'; END IF;
 END IF;
 RETURN NEW;
END;$$;
DROP TRIGGER IF EXISTS checkout_tron_no_other_open ON public.crypto_tron_orders;
CREATE TRIGGER checkout_tron_no_other_open BEFORE INSERT ON public.crypto_tron_orders
 FOR EACH ROW EXECUTE FUNCTION public.checkout_prevent_cross_chain_overlap();
DROP TRIGGER IF EXISTS checkout_bep20_no_tron_open ON public.crypto_checkout_orders;
CREATE TRIGGER checkout_bep20_no_tron_open BEFORE INSERT ON public.crypto_checkout_orders
 FOR EACH ROW EXECUTE FUNCTION public.checkout_prevent_cross_chain_overlap();
REVOKE ALL ON FUNCTION public.checkout_prevent_cross_chain_overlap() FROM public,anon,authenticated;
