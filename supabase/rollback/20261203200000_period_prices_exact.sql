-- Reverts period_prices_exact: a period's price is rounded to whole lei again.

create or replace function public.subscription_period_price(p_monthly numeric, p_months int, p_discount numeric)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select case when coalesce(p_months, 1) <= 1 then p_monthly
    else round(p_monthly * p_months * (100 - coalesce(p_discount, 0)) / 100) end
$$;

update public.schema_version set version = 134;
