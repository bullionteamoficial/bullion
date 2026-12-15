ALTER TABLE public.nowpayments_checkout_orders ADD COLUMN quote_expires_at timestamptz;
CREATE FUNCTION public.checkout_bind_nowpayments_quote(
  p_order_id uuid,p_payment_id text,p_pay_address text,p_pay_amount numeric,p_extra_id text,p_quote_expires_at timestamptz
) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE v_order public.nowpayments_checkout_orders; v_bound boolean;
BEGIN
  IF p_quote_expires_at IS NULL OR p_quote_expires_at<=now() OR p_quote_expires_at>now()+interval '24 hours'
  THEN RAISE EXCEPTION 'invalid provider quote expiration' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_order FROM public.nowpayments_checkout_orders WHERE id=p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'order not found' USING ERRCODE='P0002'; END IF;
  IF v_order.quote_expires_at IS NOT NULL AND v_order.quote_expires_at IS DISTINCT FROM p_quote_expires_at
  THEN RAISE EXCEPTION 'provider quote already bound' USING ERRCODE='23505'; END IF;
  v_bound:=public.checkout_bind_nowpayments(p_order_id,p_payment_id,p_pay_address,p_pay_amount,p_extra_id);
  UPDATE public.nowpayments_checkout_orders SET quote_expires_at=p_quote_expires_at WHERE id=p_order_id;
  RETURN v_bound;
END; $$;
REVOKE ALL ON FUNCTION public.checkout_bind_nowpayments_quote(uuid,text,text,numeric,text,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_bind_nowpayments_quote(uuid,text,text,numeric,text,timestamptz) TO service_role;
