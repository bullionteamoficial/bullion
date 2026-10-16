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
    'admin_config_audit','client_entitlements'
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
