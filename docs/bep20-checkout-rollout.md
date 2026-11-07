# BULLION — USDT BEP20 checkout foundation (disabled by default)

Status: **code review / integration testing required — NOT LIVE.**

## Scope
- Direct purchase appears in the existing license selector only when the private server flag `BULLION_CRYPTO_CHECKOUT_ENABLED=true` is set.
- Only **USDT on BNB Smart Chain mainnet (chain ID 56)**; no other tokens/networks are advertised as payable.
- Server calculates the price from `lib/pricing.ts`; unpriced powers and Welcome requests go to an adviser, not an automatic order.
- Each order receives **one dedicated, never-reused public receiving address** from an operator-provisioned pool. This supports attribution and avoids mixing client payments. Do not use rotation to bypass payment-provider or exchange security flags; dispute inaccurate flags with the provider.
- The server scans token Transfer events to the assigned address, verifies a successful tx receipt and 12 block confirmations, and settles through a service-role-only database function. The function consumes a unique on-chain event, grants entitlements and creates a 30-day license in one transaction.
- Users can read their own checkout state, but cannot insert a payment, mark themselves paid, allocate addresses, or activate a license.

## Prerequisites before any mainnet payment
1. Independently verify the official token contract, BEP20 token decimals (currently configured to 18), and chain ID using trustworthy sources and a real on-chain example. Never take a token address from a customer's message.
2. Set up a business-controlled custody wallet, preferably hardware-backed, and obtain **public deposit addresses only**. Never put private keys, seed phrases, exchange withdrawal credentials, xprv, or spending permissions in the app, GitHub, Supabase, or Vercel.
3. Import unused public addresses and the independently verified token contract into `crypto_receive_addresses`. Begin with `is_enabled=false`, inspect duplicates, and enable only approved entries. They are allocated *once* and never reassigned.
4. Set private server environment variables:
   - `BULLION_BEP20_RPC_URL` — reputable authenticated HTTPS JSON-RPC service for mainnet.
   - `BULLION_BEP20_TOKEN_CONTRACT` — verified token address (not a secret).
   - `BULLION_CRYPTO_CHECKOUT_ENABLED` — **false until approval and verified testing**.
   - `CRON_SECRET` and the existing Supabase server secret.
5. Apply and verify migration `20261107000100_crypto_checkout_foundation.sql` first in a separate development/staging Supabase database. Never change production as part of this draft PR.
6. Configure an authenticated scheduler for `GET /api/cron/crypto-payments`, at a frequency supported by the current hosting plan. **No new Vercel cron has been enabled**; the existing outreach cron is unchanged. Monitoring without scheduling is not 24/7 automatic.
7. Test end-to-end with disposable testnet equivalents or strictly controlled micro-payments after a formal review: correct transfer, underpayment, wrong token, wrong chain, replayed tx/log, expired order, simultaneous purchases, chain RPC failure, active-license conflict, DB transaction rollback, missing addresses, and cron retries. This branch currently targets chain ID 56; use a separate testnet-only config and matching migration for integration tests rather than send funds to a mainnet address before approval.
8. Check database RLS, API permissions, that `service_role` remains server-only, failure alerts, latency/uptime, client receipt email, monitoring/reconciliation and refund/support policy. Arrange for a live wallet and scheduled monitor only after these tests pass.
9. Confirm appropriate transaction screening and a clear dispute/appeal process for incorrect wallet-risk warnings. Changing deposit addresses does not solve underlying risk reports.

## Deployment safety
- **Do not merge or enable** until a reviewer verifies database constraints, RPC correctness and wallet ownership.
- With the feature flag unset/false, the existing `RequestAccessPanel` remains fully functional. Existing accounts, applications, and commercial email flows are not migrated automatically.
- The API returns 503 when the checkout is disabled; no wallet address is displayed.
- The chain monitor is fail-closed on RPC configuration errors. If settlement fails, the order is flagged for review and the address is not reassigned.
- If any deposit arrives late or to the wrong chain/contract, support staff must manually investigate; the system never activates from a screenshot or a client-side claim.
