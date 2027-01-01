-- Prevent one Razorpay payment from being attached to multiple purchases.
create unique index if not exists purchases_provider_payment_id_unique
  on public.purchases(provider_payment_id)
  where provider_payment_id is not null;
