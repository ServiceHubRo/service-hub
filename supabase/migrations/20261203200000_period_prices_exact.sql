-- Period prices without rounding to whole lei (Eduard, 3 Dec 2026): a period costs the monthly price
-- × months, less the discount, to the cent (2 decimals) — 99 lei for 12 months at 21% is 938,52 lei,
-- 149 lei is 1.412,52 lei — so the price per month on the card (total ÷ months) and the amount
-- charged always agree. Only subscription_period_price() changes; it is the one formula (the
-- offers, the monthly figure, Checkout and the colleagues' item all read it). src/lib/subscription.ts
-- and supabase/functions/_shared/periods.ts mirror it.
--
-- A subscription already sold keeps what it was sold at: Stripe holds its amount until it is changed.

create or replace function public.subscription_period_price(p_monthly numeric, p_months int, p_discount numeric)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select case when coalesce(p_months, 1) <= 1 then p_monthly
    else round(p_monthly * p_months * (100 - coalesce(p_discount, 0)) / 100, 2) end
$$;

update public.schema_version set version = 135;
