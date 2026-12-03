-- Reverts period_discounts_7_14_21: the discounts go back to 5 / 10 / 15 (only if still 7 / 14 / 21).

alter table public.platform_settings
  alter column period_discount_3 set default 5,
  alter column period_discount_6 set default 10,
  alter column period_discount_12 set default 15;

alter table public.platform_settings disable trigger platform_settings_updated_at;

update public.platform_settings
   set period_discount_3 = 5, period_discount_6 = 10, period_discount_12 = 15
 where period_discount_3 = 7 and period_discount_6 = 14 and period_discount_12 = 21;

alter table public.platform_settings enable trigger platform_settings_updated_at;

update public.schema_version set version = 133;
