-- Local-only safety regression: new payment catalog must be inert for customers.
BEGIN;
DO $$
BEGIN
  IF (SELECT count(*) FROM public.crypto_payment_methods_v2) <> 5
  THEN RAISE EXCEPTION 'Expected five method definitions'; END IF;
  IF EXISTS (SELECT 1 FROM public.crypto_payment_methods_v2 WHERE is_enabled)
  THEN RAISE EXCEPTION 'An unimplemented payment method is unexpectedly enabled'; END IF;
  IF (SELECT count(*) FROM public.crypto_payment_receivers_v2
      WHERE payment_method_id='usdt-trc20') <> 3
  THEN RAISE EXCEPTION 'Three operator-approved TRON addresses expected'; END IF;
  IF EXISTS (SELECT 1 FROM public.crypto_payment_receivers_v2
      WHERE is_enabled OR payment_method_id <> 'usdt-trc20')
  THEN RAISE EXCEPTION 'Future payment method receiver unexpectedly active'; END IF;
  IF has_table_privilege('anon','public.crypto_payment_methods_v2','SELECT') OR
     has_table_privilege('anon','public.crypto_payment_receivers_v2','INSERT') OR
     has_table_privilege('authenticated','public.crypto_payment_methods_v2','SELECT') OR
     has_table_privilege('authenticated','public.crypto_payment_receivers_v2','SELECT')
  THEN RAISE EXCEPTION 'Customer or anonymous role can read/write future payment catalog'; END IF;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.crypto_payment_methods_v2'::regclass)
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.crypto_payment_receivers_v2'::regclass)
  THEN RAISE EXCEPTION 'Future catalog tables must have RLS enabled'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.crypto_payment_methods_v2
    WHERE id='usdt-bep20' AND symbol='USDT' AND decimals=18)
  THEN RAISE EXCEPTION 'Legacy BEP20 method missing'; END IF;
END $$;
ROLLBACK;
