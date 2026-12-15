-- DEV ONLY: all writes in this fixture roll back. No external API, no real funds.
BEGIN;
INSERT INTO auth.users(id, email, email_confirmed_at, aud, role)
VALUES ('d87bd6f4-4bee-4e92-aed3-650ebb91d1d8','nowpayments-dev-fixture@example.invalid',now(),'authenticated','authenticated');
-- DEV is older and does not share the production service-role grants. Mirror only
-- the required permissions inside this rollback-only transaction.
GRANT EXECUTE ON FUNCTION public.normalize_networks(text[]),public.normalize_powers(integer[]) TO service_role;
GRANT SELECT,INSERT,UPDATE ON public.licenses,public.client_entitlements TO service_role;
GRANT SELECT ON public.crypto_checkout_orders,public.crypto_tron_orders TO service_role;
GRANT INSERT ON public.admin_config_audit TO service_role;
DO $$ DECLARE seq text; BEGIN
  seq:=pg_get_serial_sequence('public.admin_config_audit','id');
  IF seq IS NOT NULL THEN EXECUTE format('GRANT USAGE ON SEQUENCE %s TO service_role',seq); END IF;
END; $$;
SET LOCAL ROLE service_role;
DO $test$
DECLARE v_first jsonb; v_second jsonb; v_order uuid; v_count integer;
BEGIN
  IF has_function_privilege('anon','public.checkout_reserve_nowpayments(uuid,text[],integer[],integer,integer,text,text,text)','execute') OR
    has_function_privilege('authenticated','public.checkout_settle_nowpayments(uuid,text,text,numeric,text,integer,text)','execute') OR
    has_table_privilege('authenticated','public.nowpayments_checkout_orders','select')
  THEN RAISE EXCEPTION 'public access to payment records or functions'; END IF;
  BEGIN
    PERFORM public.checkout_reserve_nowpayments('d87bd6f4-4bee-4e92-aed3-650ebb91d1d8',ARRAY['BTC'],ARRAY[]::integer[],4900,9900,'test-v1-welcome','btc','unaccepted');
    RAISE EXCEPTION 'missing consent was accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  v_first:=public.checkout_reserve_nowpayments('d87bd6f4-4bee-4e92-aed3-650ebb91d1d8',ARRAY['BTC'],ARRAY[]::integer[],4900,9900,'test-v1-welcome','btc','simulator-no-earnings-v1');
  v_order:=(v_first->'order'->>'id')::uuid;
  IF NOT (v_first->>'created')::boolean THEN RAISE EXCEPTION 'first reservation did not create'; END IF;
  v_second:=public.checkout_reserve_nowpayments('d87bd6f4-4bee-4e92-aed3-650ebb91d1d8',ARRAY['BTC'],ARRAY[]::integer[],4900,9900,'test-v1-welcome','btc','simulator-no-earnings-v1');
  IF (v_second->>'created')::boolean OR (v_second->'order'->>'id')::uuid<>v_order THEN RAISE EXCEPTION 'duplicate order'; END IF;
  BEGIN
    PERFORM public.checkout_bind_nowpayments_quote(v_order,'999999999999999999','bc1qfictionaltestaddress',0.0005,NULL,now()-interval '1 minute');
    RAISE EXCEPTION 'expired quote accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  IF NOT public.checkout_bind_nowpayments_quote(v_order,'999999999999999999','bc1qfictionaltestaddress',0.0005,NULL,now()+interval '10 minutes') THEN RAISE EXCEPTION 'bind failed'; END IF;
  IF public.checkout_bind_nowpayments_quote(v_order,'999999999999999999','bc1qfictionaltestaddress',0.0005,NULL,now()+interval '10 minutes') THEN RAISE EXCEPTION 'binding not idempotent'; END IF;
  -- Advance only the synthetic quote's clock; retain the same payment ID.
  UPDATE public.nowpayments_checkout_orders SET quote_expires_at=now()-interval '1 minute' WHERE id=v_order;
  IF NOT public.checkout_refresh_nowpayments_quote(v_order,'999999999999999999',now()-interval '1 minute',0.0005,now()+interval '10 minutes')
  THEN RAISE EXCEPTION 'unpaid quote was not refreshed'; END IF;
  IF public.checkout_refresh_nowpayments_quote(v_order,'999999999999999999',now()-interval '1 minute',0.0004,now()+interval '20 minutes')
  THEN RAISE EXCEPTION 'stale quote overwrite succeeded'; END IF;
  BEGIN
    PERFORM public.checkout_settle_nowpayments(v_order,'999999999999999999','finished',0.00049999,'btc',4900,'bc1qfictionaltestaddress');
    RAISE EXCEPTION 'underpayment accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  BEGIN
    PERFORM public.checkout_settle_nowpayments(v_order,'999999999999999998','finished',0.0005,'btc',4900,'bc1qfictionaltestaddress');
    RAISE EXCEPTION 'mismatched ID accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  BEGIN
    PERFORM public.checkout_settle_nowpayments(v_order,'999999999999999999','confirmed',0.0005,'btc',4900,'bc1qfictionaltestaddress');
    RAISE EXCEPTION 'incomplete status accepted';
  EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
  IF NOT public.checkout_settle_nowpayments(v_order,'999999999999999999','finished',0.0005,'btc',4900,'bc1qfictionaltestaddress')
  THEN RAISE EXCEPTION 'synthetic settlement failed'; END IF;
  IF public.checkout_settle_nowpayments(v_order,'999999999999999999','finished',0.0005,'btc',4900,'bc1qfictionaltestaddress')
  THEN RAISE EXCEPTION 'duplicate settlement succeeded'; END IF;
  SELECT count(*) INTO v_count FROM public.licenses WHERE user_id='d87bd6f4-4bee-4e92-aed3-650ebb91d1d8' AND status='active';
  IF v_count<>1 THEN RAISE EXCEPTION 'incorrect number of licenses'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.client_entitlements WHERE user_id='d87bd6f4-4bee-4e92-aed3-650ebb91d1d8' AND networks=ARRAY['BTC'] AND NOT withdrawals_enabled)
  THEN RAISE EXCEPTION 'entitlement missing or withdrawal unexpectedly enabled'; END IF;
  -- An expired quote paid late must be recorded for review, not grant a second
  -- entitlement or pretend an expired order was paid on time.
  v_second:=public.checkout_reserve_nowpayments('d87bd6f4-4bee-4e92-aed3-650ebb91d1d8',ARRAY['BTC','ETH'],ARRAY[]::integer[],9900,19800,'test-v1-upgrade','btc','simulator-no-earnings-v1');
  v_order:=(v_second->'order'->>'id')::uuid;
  PERFORM public.checkout_bind_nowpayments(v_order,'999999999999999998','bc1qfictionaltestaddress2',0.0006,NULL);
  PERFORM public.checkout_note_nowpayments(v_order,'999999999999999998','expired',0);
  PERFORM public.checkout_note_nowpayments(v_order,'999999999999999998','finished',0.0006);
  IF NOT EXISTS(SELECT 1 FROM public.nowpayments_checkout_orders WHERE id=v_order AND state='expired' AND provider_status='finished' AND actual_paid=0.0006)
  THEN RAISE EXCEPTION 'late payment was not recorded'; END IF;
  IF EXISTS(SELECT 1 FROM public.client_entitlements WHERE user_id='d87bd6f4-4bee-4e92-aed3-650ebb91d1d8' AND 'ETH'=ANY(networks))
  THEN RAISE EXCEPTION 'late payment incorrectly granted an upgrade'; END IF;
  UPDATE public.licenses SET starts_at=now()-interval '32 days',expires_at=now()-interval '2 days',status='expired' WHERE user_id='d87bd6f4-4bee-4e92-aed3-650ebb91d1d8';
  UPDATE public.client_entitlements SET powers=ARRAY[2],powers_expires_at=now()-interval '1 day' WHERE user_id='d87bd6f4-4bee-4e92-aed3-650ebb91d1d8';
  v_second:=public.checkout_reserve_nowpayments('d87bd6f4-4bee-4e92-aed3-650ebb91d1d8',ARRAY['BTC','ETH'],ARRAY[2],29700,29700,'test-v1','btc','simulator-no-earnings-v1');
  v_order:=(v_second->'order'->>'id')::uuid;
  PERFORM public.checkout_bind_nowpayments_quote(v_order,'999999999999999997','bc1qfictionaltestaddress3',0.0009,NULL,now()+interval '10 minutes');
  PERFORM public.checkout_settle_nowpayments(v_order,'999999999999999997','finished',0.0009,'btc',29700,'bc1qfictionaltestaddress3');
  IF NOT EXISTS(SELECT 1 FROM public.client_entitlements WHERE user_id='d87bd6f4-4bee-4e92-aed3-650ebb91d1d8' AND powers=ARRAY[2] AND powers_expires_at=now()+interval '30 days') THEN RAISE EXCEPTION 'renewal retained stale power expiration'; END IF;
  RAISE NOTICE 'synthetic reservation, consent, binding, mismatch, underpayment, duplicate and activation tests passed';
END; $test$;
ROLLBACK;
