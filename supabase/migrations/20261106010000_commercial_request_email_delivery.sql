-- Tracks a provider-accepted request email by request and stage (not final inbox delivery).
CREATE TABLE IF NOT EXISTS public.commercial_request_email_delivery (
  request_id uuid NOT NULL REFERENCES public.access_requests(id) ON DELETE CASCADE,
  stage text NOT NULL CHECK (stage IN ('initial','24h','72h','manual')),
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (request_id, stage)
);
ALTER TABLE public.commercial_request_email_delivery ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.commercial_request_email_delivery FROM anon, authenticated;
CREATE INDEX IF NOT EXISTS commercial_request_email_sent_idx
  ON public.commercial_request_email_delivery (sent_at DESC) WHERE sent_at IS NOT NULL;
COMMENT ON TABLE public.commercial_request_email_delivery IS
  'Server-only log of emails accepted by provider; not a delivery/open confirmation.';
