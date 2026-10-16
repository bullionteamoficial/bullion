-- Internal trigger functions must not be directly callable via PostgREST.
-- Existing database triggers continue to invoke their functions.
-- Apply to production via the approved Supabase migration workflow.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
