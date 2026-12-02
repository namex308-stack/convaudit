CREATE TABLE IF NOT EXISTS public.paddle_audit_purchases (
  transaction_id text PRIMARY KEY
    CHECK (transaction_id ~ '^txn_[a-z0-9]{26}$'),
  report_url text NOT NULL CHECK (length(report_url) <= 2048),
  purchased_at bigint NOT NULL CHECK (purchased_at > 0),
  original_report_generated_at bigint,
  reexamination_status text NOT NULL DEFAULT 'available'
    CHECK (reexamination_status IN ('available', 'processing', 'used')),
  reexamination_pending_at bigint,
  reexamination_pending_token uuid,
  reexamination_used_at bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.paddle_audit_purchases ENABLE ROW LEVEL SECURITY;
