-- Billing period discounts (Eduard, 3 Dec 2026): 7%, 14% and 21% for 3, 6 and 12 months (they were
-- 5, 10 and 15). The discount still applies to every plan — the launch price and paid colleagues
-- included — as set in subscription_period_price(); only the figures change.
--
-- · The column defaults change for any new settings row.
-- · The settings row changes only while it still holds the old defaults (5 / 10 / 15), so a value
--   an admin set by hand in Setări platformă is left alone.
-- · A subscription keeps the discount it was sold with (subscriptions.period_discount); nothing
--   already sold changes.

alter table public.platform_settings
  alter column period_discount_3 set default 7,
  alter column period_discount_6 set default 14,
  alter column period_discount_12 set default 21;

alter table public.platform_settings disable trigger platform_settings_updated_at;

update public.platform_settings
   set period_discount_3 = 7, period_discount_6 = 14, period_discount_12 = 21
 where period_discount_3 = 5 and period_discount_6 = 10 and period_discount_12 = 15;

alter table public.platform_settings enable trigger platform_settings_updated_at;

update public.schema_version set version = 134;
