-- «كود المكتب» — money wiring. DRAFT FOR REVIEW. NOT APPLIED. Needs Yousef's direct approval (moves money).
-- Builds on docs/agency_referral_code.sql (applied 23/12). Idempotent.
-- Everything happens inside the database, so the payments / esim-pay Edge Functions are NOT changed:
--   A) agency credit offsets the fixed fee of that agency's own booking, at the moment the payment turns 'paid'
--   B) 10% eSIM discount for a referred traveler, applied when the eSIM order is created (before any invoice)
--   C) daily cron that turns finished trips into agency credit
-- Nothing runs while referral_settings.enabled = false.

alter table public.referral_settings add column if not exists knet_fee_kwd numeric(10,3) not null default 0.120;
alter table public.payments add column if not exists referral_credit_kwd numeric(10,3) not null default 0;
alter table public.esim_orders add column if not exists referral_discount_kwd numeric(10,3) not null default 0;

create table if not exists public.agency_referral_credit_uses (
  payment_id uuid primary key references public.payments(id) on delete cascade,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  amount numeric(10,3) not null,
  used_at timestamptz not null default now()
);
alter table public.agency_referral_credit_uses enable row level security;
revoke all on public.agency_referral_credit_uses from anon, authenticated;

-- A) Credit against the fixed fee. Runs once, inside the same UPDATE that marks the payment paid.
--    commission goes down by the credit used, partner_share goes up by the same amount; the traveler's charge is unchanged.
create or replace function public.referral_apply_credit() returns trigger
language plpgsql security definer set search_path = public as $$
declare want numeric; left_ numeric; k record; take numeric;
begin
  if not (select enabled from public.referral_settings) then return new; end if;
  if coalesce(new.is_test,false) or new.agency_id is null or coalesce(new.commission,0) <= 0 then return new; end if;
  if exists (select 1 from public.agency_referral_credit_uses where payment_id = new.id) then return new; end if;
  want := new.commission; left_ := want;
  for k in select id, amount - used_amount as avail from public.agency_referral_credits
           where agency_id = new.agency_id and status = 'approved' and expires_at > now() and amount > used_amount
           order by expires_at, earned_at for update loop
    exit when left_ <= 0;
    take := least(k.avail, left_);
    update public.agency_referral_credits set used_amount = used_amount + take,
      status = case when used_amount + take >= amount then 'used' else status end where id = k.id;
    left_ := left_ - take;
  end loop;
  if want - left_ > 0 then
    new.referral_credit_kwd := round(want - left_, 3);
    new.commission := round(new.commission - new.referral_credit_kwd, 3);
    new.partner_share := round(coalesce(new.partner_share,0) + new.referral_credit_kwd, 3);
    insert into public.agency_referral_credit_uses (payment_id, agency_id, amount) values (new.id, new.agency_id, new.referral_credit_kwd);
  end if;
  return new;
end $$;
revoke all on function public.referral_apply_credit() from public, anon, authenticated;

drop trigger if exists payments_referral_credit on public.payments;
create trigger payments_referral_credit before update of status on public.payments
  for each row when (new.status = 'paid' and old.status is distinct from 'paid')
  execute function public.referral_apply_credit();

-- B) eSIM discount for a referred traveler (never below cost + KNET fee + 0.5 KWD, never above the normal price).
--    Set at insert, so esim-pay's invoice and both amount checks (callback + webhook) see the same price.
create or replace function public.referral_esim_discount() returns trigger
language plpgsql security definer set search_path = public as $$
declare p numeric;
begin
  if coalesce(new.price_kwd,0) <= 0 or new.cost_kwd is null or coalesce(new.is_test,false) then return new; end if;
  p := public.referral_esim_price(new.user_id, new.price_kwd, new.cost_kwd, (select knet_fee_kwd from public.referral_settings));
  if p < new.price_kwd then
    new.referral_discount_kwd := round(new.price_kwd - p, 3);
    new.price_kwd := p;
  end if;
  return new;
end $$;
revoke all on function public.referral_esim_discount() from public, anon, authenticated;

drop trigger if exists esim_orders_referral_discount on public.esim_orders;
create trigger esim_orders_referral_discount before insert on public.esim_orders
  for each row execute function public.referral_esim_discount();

-- Agency page: show credit used too (monthly).
-- (my_referral() already shows balance; uses are visible to admin via agency_referral_credit_uses.)

-- C) Daily accrual at 06:15 Kuwait (03:15 UTC). Does nothing while the program is off.
select cron.schedule('referral-accrue', '15 3 * * *', $$select public.referral_accrue_credits()$$)
where not exists (select 1 from cron.job where jobname = 'referral-accrue');
