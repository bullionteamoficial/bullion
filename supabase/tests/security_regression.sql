-- BULLION free local-only security regression checks.
-- Metadata-only: no production credentials, data mutations or external requests.
DO $$
DECLARE
  v_name text;
  v_table text;
  v_fn oid;
  v_bad text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'profiles','licenses','access_requests','admin_license_audit',
    'admin_config_audit','client_entitlements',
    'lead_outreach_delivery','lead_outreach_unsubscribed','sales_lead_pipeline','user_contact_preferences'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relname=v_table AND c.relkind IN ('r','p')
        AND c.relrowsecurity
    ) THEN
      RAISE EXCEPTION 'RLS missing for public.%',v_table;
    END IF;
  END LOOP;

  FOREACH v_name IN ARRAY ARRAY['handle_new_user','set_updated_at'] LOOP
    SELECT p.oid INTO v_fn
    FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname=v_name AND p.pronargs=0;
    IF v_fn IS NULL THEN
      RAISE EXCEPTION 'Internal trigger function missing: %',v_name;
    END IF;
    IF has_function_privilege('anon',v_fn,'EXECUTE')
       OR has_function_privilege('authenticated',v_fn,'EXECUTE') THEN
      RAISE EXCEPTION 'API roles may execute internal trigger: %',v_name;
    END IF;
  END LOOP;

  SELECT string_agg(p.proname,', ') INTO v_bad
  FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.prosecdef
    AND (
      has_function_privilege('anon',p.oid,'EXECUTE')
      OR NOT EXISTS (
        SELECT 1 FROM unnest(coalesce(p.proconfig,ARRAY[]::text[])) cfg
        WHERE cfg LIKE 'search_path=%'
      )
    );
  IF v_bad IS NOT NULL THEN
    RAISE EXCEPTION 'Privileged function exposure or unsafe search_path: %',v_bad;
  END IF;
END;
$$;

-- All user-sensitive tables must refuse direct API-role access unless a
-- deliberately scoped RLS policy exists. These three are RPC-only.
DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['access_requests','client_entitlements','admin_config_audit',
    'lead_outreach_delivery','lead_outreach_unsubscribed','sales_lead_pipeline','user_contact_preferences'] LOOP
    IF has_table_privilege('anon',format('public.%I',v_table),'SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('authenticated',format('public.%I',v_table),'SELECT,INSERT,UPDATE,DELETE') THEN
      RAISE EXCEPTION 'RPC-only table unexpectedly exposed: %',v_table;
    END IF;
  END LOOP;
END;
$$;

-- The only public functions directly callable by authenticated clients
-- must be in an explicit allowlist; newly added privileged RPCs fail CI
-- until reviewed. Internal helpers must not be callable from API roles.
DO $$
DECLARE
  v_name text;
  v_allowed text[] := ARRAY[
    'is_admin','admin_license_overview','admin_license_metrics',
    'admin_activate_license','admin_renew_license','admin_revoke_license',
    'admin_client_summary','admin_get_client','admin_client_licenses',
    'admin_client_requests','admin_list_requests','admin_upcoming_expirations',
    'admin_control_metrics','admin_client_history','admin_set_client_networks',
    'admin_set_client_powers','admin_set_client_dashboard','admin_review_request',
    'request_plan_access','get_my_access',
    'admin_get_demo_recording_mode','admin_set_demo_recording_mode','get_my_demo_recording_mode',
    'admin_get_sales_leads','admin_set_sales_lead','admin_sales_opportunities',
    'get_my_contact_prefs','set_my_contact_prefs',
    'admin_get_lead_contacts','admin_log_lead_contact',
    -- Commercial RPCs reviewed: access is checked inside each SECURITY DEFINER function.
    'admin_client_payments','admin_commercial_funnel','admin_get_request',
    'admin_list_commercial_requests','admin_record_renewal',
    'admin_review_request_commercial','admin_set_welcome_eligibility',
    'record_request_notification','request_plan_access_commercial'
  ];
BEGIN
  SELECT string_agg(DISTINCT p.proname,', ') INTO v_name
  FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='public' AND p.prosecdef
    AND has_function_privilege('authenticated',p.oid,'EXECUTE')
    AND NOT (p.proname = ANY(v_allowed));
  IF v_name IS NOT NULL THEN
    RAISE EXCEPTION 'Unexpected authenticated privileged RPC: %',v_name;
  END IF;
END;
$$;

-- Automatic crypto settlement is service-only. Client roles cannot confirm a payment.
DO $$
DECLARE
  v_fn oid;
BEGIN
  FOR v_fn IN
    SELECT p.oid FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname='public' AND p.proname IN
      ('checkout_create_bep20_order','checkout_settle_verified_bep20')
  LOOP
    IF has_function_privilege('anon',v_fn,'EXECUTE')
       OR has_function_privilege('authenticated',v_fn,'EXECUTE') THEN
      RAISE EXCEPTION 'Crypto settlement RPC exposed to a client role: %',v_fn;
    END IF;
    IF NOT has_function_privilege('service_role',v_fn,'EXECUTE') THEN
      RAISE EXCEPTION 'Crypto settlement RPC inaccessible to trusted service role: %',v_fn;
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relname='crypto_checkout_orders' AND c.relrowsecurity) THEN
    RAISE EXCEPTION 'RLS missing on crypto_checkout_orders';
  END IF;
END;
$$;
