# BULLION security operations (zero additional spend)

## Controls already in place
- Supabase Auth handles password hashing and sessions.
- Server-side admin actions require `requireAdmin()`, and privileged SQL RPCs perform role checks.
- RLS is enabled on customer-sensitive tables; RPC-only tables intentionally have no direct RLS policies.
- SQL security regression tests cover table exposure, privileged function search paths, trigger permissions and privileged RPC allowlists.
- HTTP response security headers, HSTS and no-store on private pages.
- GitHub CI runs typecheck, build, database tests, static security assertions and tracked-file secret patterns.

## Important boundaries
- The tracked-file scanner is heuristic; it is **not** a complete audit of Git history or a guarantee that secrets never leaked.
- The Supabase security advisor flags privileged RPCs because they are callable by the authenticated role. Their function bodies must still verify the admin role. Do not revoke all authenticated RPCs: the dashboard and admin app depend on them.
- Tables with RLS and no policies are deliberately inaccessible directly. Do not add permissive policies to clear advisory INFO messages.
- `request_plan_access` has a server-side request limit; this does not protect sign-in or password reset from brute force.
- Production account recovery and actual sign-in after reset require a disposable test account and a real email round trip; source review alone does not prove end-to-end success.
- Never modify production funds, licenses, access or balances for a security test.

## Free operational checklist
1. Supabase Auth > Attack Protection: inspect available CAPTCHA and rate limit controls. Activate only if available on the current plan and after verifying legitimate user flow.
2. Supabase Auth > Security: check leaked-password protection availability. If paid-only, leave disabled rather than upgrading.
3. Keep MFA enabled for GitHub, Supabase, Vercel and the BULLION administrator account.
4. Review production environment variables for unexpected service-role secrets; do not expose secret values in tickets or screenshots.
5. Review auth logs for unusual reset/sign-in activity. Use existing provider free-tier logs; no external monitoring service required.
6. Validate CI before merging. Never merge a failing or pending security PR.
7. Verify the recovery email URL and sign-in with a dedicated test account after deployment.

## References
- https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable
- https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy
