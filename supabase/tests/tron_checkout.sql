-- Run only on local disposable Supabase. No mainnet transfers are made.
BEGIN;
SELECT set_config('bullion.test_tron_user',:'crypto_1',true);
SELECT set_config('bullion.test_tron_user2',:'crypto_2',true);

DO $$
BEGIN
 IF (SELECT count(*) FROM public.crypto_payment_receivers_v2 WHERE payment_method_id='usdt-trc20') <> 3
 THEN RAISE EXCEPTION 'TRON receivers missing'; END IF;
 IF EXISTS(SELECT 1 FROM public.crypto_payment_receivers_v2 WHERE payment_method_id='usdt-trc20' AND is_enabled)
 THEN RAISE EXCEPTION 'TRON receivers must start disabled';END IF;
 IF EXISTS(SELECT 1 FROM public.crypto_payment_methods_v2 WHERE id='usdt-trc20' AND is_enabled)
 THEN RAISE EXCEPTION 'TRON method must start disabled';END IF;
 IF has_table_privilege('authenticated','public.crypto_tron_orders','INSERT') OR
    has_table_privilege('anon','public.crypto_tron_orders','SELECT') OR
    has_table_privilege('authenticated','public.crypto_tron_events','INSERT')
 THEN RAISE EXCEPTION 'Public TRON ledger write exposed';END IF;
 IF has_function_privilege('authenticated',
  'public.checkout_settle_verified_tron(uuid,text,integer,bigint,numeric,timestamptz)','EXECUTE')
 THEN RAISE EXCEPTION 'Public TRON settlement exposed'; END IF;
END $$;

UPDATE public.crypto_payment_methods_v2 SET is_enabled=true WHERE id='usdt-trc20';
UPDATE public.crypto_payment_receivers_v2 SET is_enabled=true WHERE payment_method_id='usdt-trc20';
UPDATE public.crypto_receive_addresses SET is_enabled=true;

SELECT o.id tron_order,o.receiver_id tron_receiver,o.amount_usdt tron_amount
 FROM public.checkout_create_tron_order(
  current_setting('bullion.test_tron_user')::uuid,
  ARRAY['BTC'],ARRAY[]::integer[],49,99,'test-welcome-v2-welcome') o
\gset
SELECT set_config('bullion.tron_order',:'tron_order',true);
SELECT set_config('bullion.tron_receiver',:'tron_receiver',true);
SELECT set_config('bullion.tron_amount',:'tron_amount',true);

DO $$
DECLARE v_order public.crypto_tron_orders;
BEGIN
 IF current_setting('bullion.tron_amount')::numeric <> 49.01 THEN
  RAISE EXCEPTION 'Wrong identifying USDT amount'; END IF;
 SELECT * INTO v_order FROM public.checkout_create_tron_order(
  current_setting('bullion.test_tron_user')::uuid,
  ARRAY['BTC'],ARRAY[]::integer[],49,99,'test-welcome-v2-welcome');
 IF v_order.id<>current_setting('bullion.tron_order')::uuid THEN
  RAISE EXCEPTION 'TRON order replay created second order'; END IF;
 BEGIN
   PERFORM public.checkout_create_bep20_order(
    current_setting('bullion.test_tron_user')::uuid,
    ARRAY['ETH'],ARRAY[]::integer[],99,99,'test-v1',100,
    '0x55d398326f99059ff775485246999027b3197955');
   RAISE EXCEPTION 'Cross-chain concurrency was allowed';
 EXCEPTION WHEN unique_violation THEN NULL;
 END;
 -- A fabricated settlement with a wrong amount must never activate a license.
 BEGIN
   PERFORM public.checkout_settle_verified_tron(
    current_setting('bullion.tron_order')::uuid,repeat('b',64),0,100,1,now());
   RAISE EXCEPTION 'Incorrect payment amount was accepted';
 EXCEPTION WHEN invalid_parameter_value THEN NULL;
 END;
END $$;

SELECT public.checkout_settle_verified_tron(
 current_setting('bullion.tron_order')::uuid,repeat('a',64),0,100,
 current_setting('bullion.tron_amount')::numeric * 1000000,now()) AS tron_settled
\gset
SELECT set_config('bullion.tron_settled',:'tron_settled',true);

DO $$
DECLARE replay boolean;
BEGIN
 IF current_setting('bullion.tron_settled')::boolean IS NOT TRUE THEN
  RAISE EXCEPTION 'TRON settlement failed';END IF;
 SELECT public.checkout_settle_verified_tron(
  current_setting('bullion.tron_order')::uuid,repeat('a',64),0,100,
  current_setting('bullion.tron_amount')::numeric * 1000000,now()) INTO replay;
 IF replay IS NOT FALSE THEN RAISE EXCEPTION 'Settlement is not idempotent';END IF;
 IF (SELECT count(*) FROM public.crypto_tron_events WHERE order_id=current_setting('bullion.tron_order')::uuid)<>1
 THEN RAISE EXCEPTION 'Duplicate TRON event inserted';END IF;
 IF (SELECT count(*) FROM public.licenses
  WHERE user_id=current_setting('bullion.test_tron_user')::uuid AND status='active')<>1
 THEN RAISE EXCEPTION 'One-time TRON activation did not create exactly one license';END IF;
 IF (SELECT networks FROM public.client_entitlements
  WHERE user_id=current_setting('bullion.test_tron_user')::uuid)<>ARRAY['BTC']
 THEN RAISE EXCEPTION 'TRON activation granted incorrect Network';END IF;
END $$;

-- The second user can still create a fresh TRC20 order on a different receiver.
SELECT o.id second_order,o.receiver_id second_receiver FROM public.checkout_create_tron_order(
 current_setting('bullion.test_tron_user2')::uuid,
 ARRAY['ETH'],ARRAY[]::integer[],49,99,'test-welcome-v2-welcome') o
\gset
SELECT set_config('bullion.tron_second_receiver',:'second_receiver',true);
DO $$
BEGIN
 IF current_setting('bullion.tron_second_receiver')::uuid = current_setting('bullion.tron_receiver')::uuid
 THEN RAISE EXCEPTION 'Another order reused a busy TRON receiver';END IF;
END $$;
-- Regression: expiration must not permanently block the 3-address pool.
SELECT set_config('bullion.tron_second_order',:'second_order',true);
UPDATE public.crypto_tron_orders
  SET expires_at=now()-interval '1 minute'
  WHERE id=current_setting('bullion.tron_second_order')::uuid;
SELECT public.checkout_expire_tron_orders() AS expired_count \gset
SELECT set_config('bullion.tron_expired_count',:'expired_count',true);
DO $$
BEGIN
 IF current_setting('bullion.tron_expired_count')::integer<1 THEN
  RAISE EXCEPTION 'Expired TRON pending order was never cleaned'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.crypto_tron_orders
  WHERE id=current_setting('bullion.tron_second_order')::uuid
   AND status='expired') THEN
  RAISE EXCEPTION 'Stale order status was not updated'; END IF;
 IF has_function_privilege('authenticated','public.checkout_expire_tron_orders()','EXECUTE') THEN
  RAISE EXCEPTION 'Expired-order cleanup RPC was exposed to customers'; END IF;
END $$;
SELECT o.id next_order,o.receiver_id next_receiver
 FROM public.checkout_create_tron_order(
  current_setting('bullion.test_tron_user2')::uuid,
  ARRAY['ETH'],ARRAY[]::integer[],49,99,'test-welcome-v2-welcome') o
\gset
SELECT set_config('bullion.tron_next_receiver',:'next_receiver',true);
DO $$
BEGIN
 IF current_setting('bullion.tron_next_receiver')::uuid =
    current_setting('bullion.tron_second_receiver')::uuid THEN
  RAISE EXCEPTION 'Reallocated a TRON address inside the 72-hour late-payment hold'; END IF;
END $$;
ROLLBACK;
