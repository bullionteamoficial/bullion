CREATE FUNCTION public.checkout_refresh_nowpayments_quote(
  p_order_id uuid,p_payment_id text,p_old_expires_at timestamptz,p_pay_amount numeric,p_quote_expires_at timestamptz
) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE v_order public.nowpayments_checkout_orders;
BEGIN
  IF p_payment_id IS NULL OR p_pay_amount IS NULL OR p_pay_amount<=0 OR
     p_pay_amount IN ('NaN'::numeric,'Infinity'::numeric) OR scale(p_pay_amount)>30 OR
     p_quote_expires_at IS NULL OR p_quote_expires_at<=now() OR p_quote_expires_at>now()+interval '24 hours'
  THEN RAISE EXCEPTION 'invalid provider estimate' USING ERRCODE='22023'; END IF;
  SELECT * INTO v_order FROM public.nowpayments_checkout_orders WHERE id=p_order_id FOR UPDATE;
  IF NOT FOUND OR v_order.provider_payment_id IS DISTINCT FROM p_payment_id THEN
    RAISE EXCEPTION 'unmatched provider payment' USING ERRCODE='22023';
  END IF;
  -- A concurrent callback or updated quote must prevent overwriting a paid
  -- or otherwise changed order. Refresh the estimate, never the payment ID.
  IF v_order.state<>'pending' OR v_order.provider_status IS DISTINCT FROM 'waiting' OR
     coalesce(v_order.actual_paid,0)<>0 OR v_order.quote_expires_at IS DISTINCT FROM p_old_expires_at OR
     (v_order.quote_expires_at IS NOT NULL AND v_order.quote_expires_at>now())
  THEN RETURN false; END IF;
  UPDATE public.nowpayments_checkout_orders SET pay_amount=p_pay_amount,quote_expires_at=p_quote_expires_at
    WHERE id=p_order_id;
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.checkout_refresh_nowpayments_quote(uuid,text,timestamptz,numeric,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.checkout_refresh_nowpayments_quote(uuid,text,timestamptz,numeric,timestamptz) TO service_role;
