-- Prevent exhausted TRON receiving-wallet pools after unpaid orders expire.
-- Existing orders remain in the ledger and are still scanned for 72 hours.
-- This function is strictly service-role only. No public write permissions.
CREATE OR REPLACE FUNCTION public.checkout_expire_tron_orders()
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE affected integer;
BEGIN
 UPDATE public.crypto_tron_orders
   SET status='expired'
   WHERE status='awaiting_payment'
     AND expires_at<=now();
 GET DIAGNOSTICS affected = ROW_COUNT;
 RETURN affected;
END; $$;

REVOKE ALL ON FUNCTION public.checkout_expire_tron_orders() FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_expire_tron_orders() TO service_role;
COMMENT ON FUNCTION public.checkout_expire_tron_orders()
IS 'Safely expires unpaid TRC20 orders, but keeps their receivers reserved for the 72-hour late-payment window.';
