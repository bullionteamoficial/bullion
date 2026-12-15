CREATE OR REPLACE FUNCTION public.checkout_note_nowpayments(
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
  IF v_order.state IN ('expired','review') THEN
    -- A late payment or subsequent payment on a review order must be recorded,
    -- but never automatically grant access or reopen an overlapping checkout.
    IF p_actual_paid>0 AND (v_order.provider_status IS DISTINCT FROM p_provider_state OR v_order.actual_paid IS DISTINCT FROM p_actual_paid) THEN
      UPDATE public.nowpayments_checkout_orders SET provider_status=p_provider_state,actual_paid=p_actual_paid WHERE id=p_order_id;
      INSERT INTO public.admin_config_audit(actor_user_id,client_user_id,action,details)
        VALUES(NULL,v_order.user_id,'nowpayments_simulator_late_payment_review',jsonb_build_object('order_id',v_order.id));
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
