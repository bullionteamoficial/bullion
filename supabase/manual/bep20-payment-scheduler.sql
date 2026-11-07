-- OPERATOR-ONLY TEMPLATE. DO NOT RUN IN PRODUCTION BEFORE
-- confirming the isolated CRON secret, Vercel endpoint and release approval.
--
-- Prerequisites:
-- 1. Verify pg_cron and pg_net are available and explicitly enable their
--    extensions on Supabase through Dashboard > Database > Extensions.
-- 2. Store these 2 values securely in Supabase Vault (Dashboard):
--    bullion_checkout_base_url    e.g. https://bullionmining.app (no trailing slash)
--    bullion_crypto_cron_secret  same value as private Vercel variable
--                                BULLION_CRYPTO_CRON_SECRET.
--    NEVER commit secret values, include them in a URL or print them in logs.
-- 3. Set BULLION_CRYPTO_CHECKOUT_ENABLED=false until audited and approved.
-- 4. Verify CRON_SECRET for outreach remains a different secret.

select cron.schedule(
  'bullion-bep20-payment-scan',
  '*/2 * * * *',
  $cron$
    select net.http_get(
      url := (
        select decrypted_secret
        from vault.decrypted_secrets
        where name = 'bullion_checkout_base_url'
        limit 1
      ) || '/api/cron/crypto-payments',
      headers := jsonb_build_object(
        'Authorization', 'Bearer ' || (
          select decrypted_secret
          from vault.decrypted_secrets
          where name = 'bullion_crypto_cron_secret'
          limit 1
        )
      ),
      timeout_milliseconds := 60000
    );
  $cron$
);

-- To inspect the schedule and history:
-- select jobid,jobname,schedule,active from cron.job where jobname='bullion-bep20-payment-scan';
-- select * from cron.job_run_details order by start_time desc limit 10;
--
-- To stop the scheduler:
-- select cron.unschedule('bullion-bep20-payment-scan');
