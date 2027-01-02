-- Track delivery email status without exposing Drive file IDs to students.
alter table public.purchases
  add column if not exists delivery_email_status text not null default 'pending'
    check (delivery_email_status in ('pending', 'sending', 'sent', 'failed')),
  add column if not exists delivery_email_sent_at timestamptz;

-- Keep the existing purchase RLS policy: students can read only their own purchase rows.
