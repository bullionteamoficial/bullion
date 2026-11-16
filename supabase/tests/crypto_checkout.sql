-- Local-only transactional checkout regression. IDs are disposable GoTrue users.
BEGIN;
SELECT set_config('bullion.crypto_1', :'crypto_1', true);
SELECT set_config('bullion.crypto_2', :'crypto_2', true);
SELECT set_config('bullion.crypto_3', :'crypto_3', true);
SELECT set_config('bullion.crypto_4', :'crypto_4', true);
UPDATE public.crypto_receive_addresses SET is_enabled=true;
SELECT o.id first_order, o.receive_address_id first_address, o.amount_usdt first_amount
FROM public.checkout_create_bep20_order(current_setting('bullion.crypto_1')::uuid,ARRAY['BTC'],ARRAY[]::integer[],
  99,99,'test-v1',100,'0x55d398326f99059ff775485246999027b3197955') o
\gset
SELECT set_config('bullion.first_order', :'first_order', true);
SELECT set_config('bullion.first_address', :'first_address', true);
SELECT set_config('bullion.first_amount', :'first_amount', true);
-- Replaying a customer request returns the same order.
DO $$
DECLARE v_id uuid;
BEGIN
  SELECT id INTO v_id FROM public.checkout_create_bep20_order(current_setting('bullion.crypto_1')::uuid,
    ARRAY['BTC'],ARRAY[]::integer[],99,99,'test-v1',100,
    '0x55d398326f99059ff775485246999027b3197955');
  IF v_id <> current_setting('bullion.first_order')::uuid THEN RAISE EXCEPTION 'Duplicate order instead of idempotency'; END IF;
END $$;

SELECT o.id second_order, o.receive_address_id second_address, o.amount_usdt second_amount
FROM public.checkout_create_bep20_order(current_setting('bullion.crypto_2')::uuid,ARRAY['ETH'],ARRAY[]::integer[],
  99,99,'test-v1',100,'0x55d398326f99059ff775485246999027b3197955') o
\gset
SELECT set_config('bullion.second_order', :'second_order', true);
SELECT set_config('bullion.second_address', :'second_address', true);
SELECT set_config('bullion.second_amount', :'second_amount', true);
SELECT o.id third_order, o.receive_address_id third_address, o.amount_usdt third_amount
FROM public.checkout_create_bep20_order(current_setting('bullion.crypto_3')::uuid,ARRAY['LTC'],ARRAY[]::integer[],
  99,99,'test-v1',100,'0x55d398326f99059ff775485246999027b3197955') o
\gset
SELECT set_config('bullion.third_order', :'third_order', true);
SELECT set_config('bullion.third_address', :'third_address', true);
SELECT set_config('bullion.third_amount', :'third_amount', true);

DO $$
BEGIN
  IF current_setting('bullion.first_address')::uuid = current_setting('bullion.second_address')::uuid
  OR current_setting('bullion.second_address')::uuid = current_setting('bullion.third_address')::uuid
  OR current_setting('bullion.first_address')::uuid = current_setting('bullion.third_address')::uuid
  THEN RAISE EXCEPTION 'Two simultaneous orders shared a receiver'; END IF;
  IF current_setting('bullion.first_amount')::numeric <> 99.01 OR
     current_setting('bullion.second_amount')::numeric <> 99.01 OR
     current_setting('bullion.third_amount')::numeric <> 99.01
  THEN RAISE EXCEPTION 'Quote identifier was not assigned as intended'; END IF;
END $$;

-- Settles one verified transfer into exactly one entitlement and one license.
SELECT public.checkout_settle_verified_bep20(
  current_setting('bullion.first_order')::uuid, ('0x'||repeat('a',64)),0,123456,
  (current_setting('bullion.first_amount')::numeric * 1000000000000000000),now()
) AS first_settlement
\gset
SELECT set_config('bullion.first_settlement', :'first_settlement', true);
DO $$
BEGIN
 IF current_setting('bullion.first_settlement')::boolean IS DISTINCT FROM true THEN
   RAISE EXCEPTION 'First settlement failed';
 END IF;
 IF (SELECT count(*) FROM public.licenses WHERE user_id=current_setting('bullion.crypto_1')::uuid AND status='active') <> 1 THEN
   RAISE EXCEPTION 'License was not activated exactly once';
 END IF;
 IF (SELECT networks FROM public.client_entitlements WHERE user_id=current_setting('bullion.crypto_1')::uuid) <> ARRAY['BTC'] THEN
   RAISE EXCEPTION 'Wrong networks activated';
 END IF;
END $$;
SELECT public.checkout_settle_verified_bep20(
  current_setting('bullion.first_order')::uuid, ('0x'||repeat('a',64)),0,123456,
  (current_setting('bullion.first_amount')::numeric * 1000000000000000000),now()
) AS repeated_settlement
\gset
SELECT set_config('bullion.repeated_settlement', :'repeated_settlement', true);
DO $$
BEGIN
 IF current_setting('bullion.repeated_settlement')::boolean IS DISTINCT FROM false THEN
   RAISE EXCEPTION 'Replay created a second payment';
 END IF;
 IF (SELECT count(*) FROM public.crypto_payment_events WHERE order_id=current_setting('bullion.first_order')::uuid) <> 1 THEN
   RAISE EXCEPTION 'Duplicate chain event';
 END IF;
END $$;

-- All 3 wallets have been allocated; wallet #1 becomes reusable after settlement.
SELECT o.id fourth_order, o.receive_address_id fourth_address, o.amount_usdt fourth_amount
FROM public.checkout_create_bep20_order(current_setting('bullion.crypto_4')::uuid,ARRAY['BTC'],ARRAY[]::integer[],
  99,99,'test-v1',100,'0x55d398326f99059ff775485246999027b3197955') o
\gset
SELECT set_config('bullion.fourth_order', :'fourth_order', true);
SELECT set_config('bullion.fourth_address', :'fourth_address', true);
SELECT set_config('bullion.fourth_amount', :'fourth_amount', true);
DO $$
BEGIN
  IF current_setting('bullion.fourth_address')::uuid <> current_setting('bullion.first_address')::uuid THEN
    RAISE EXCEPTION 'Confirmed wallet was not reused';
  END IF;
  IF current_setting('bullion.fourth_amount')::numeric <> 99.02 THEN
    RAISE EXCEPTION 'Reuse must generate a unique amount per wallet';
  END IF;
  IF (SELECT count(*) FROM public.crypto_checkout_orders WHERE receive_address_id=current_setting('bullion.first_address')::uuid) <> 2 THEN
    RAISE EXCEPTION 'Expected wallet history was not retained';
  END IF;
END $$;
ROLLBACK;
