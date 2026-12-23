-- «كود المكتب» (agency referral code). APPLIED 2026-12-23 with Yousef's direct approval (migration agency_referral_code).
-- Spec: board row agency_code_build_1223. Program is switched OFF (referral_settings.enabled=false).
-- Idempotent: safe to run twice. Touches no existing table, no payment flow, no price.
-- What is NOT here on purpose (each needs its own approval because it moves money):
--   * using the credit against an agency's fixed fees (payments / payouts)
--   * applying the 10% eSIM discount inside esim-pay (this file only gives the price helper)
--   * the cron schedule for referral_accrue_credits() (commented at the end)

-- 1) Settings (one row). Program starts switched OFF.
create table if not exists public.referral_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default false,
  starts_at timestamptz,                         -- users created before this are "old users": cannot redeem
  reward_kwd numeric(10,3) not null default 1.5, -- credit to the agency per paid trip booking
  attribution_months int not null default 6,     -- how long a traveler stays attributed
  redeem_window_days int not null default 7,     -- days after sign-up to enter a code (and before first booking)
  credit_valid_months int not null default 12,   -- credit expires after this
  esim_discount_pct numeric(5,2) not null default 10,
  esim_min_profit_kwd numeric(10,3) not null default 0.5,
  updated_at timestamptz not null default now()
);
insert into public.referral_settings (id) values (true) on conflict do nothing;

-- 2) One code per agency. Active only after admin approves the Instagram post link.
create table if not exists public.agency_referral_codes (
  agency_id uuid primary key references public.agencies(id) on delete cascade,
  code text not null unique,
  instagram_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid
);

-- 3) Which traveler came with which code (one per traveler, locked once set).
create table if not exists public.traveler_referrals (
  traveler_id uuid primary key references auth.users(id) on delete cascade,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  redeemed_at timestamptz not null default now(),
  ends_at timestamptz not null
);
create index if not exists traveler_referrals_agency_idx on public.traveler_referrals(agency_id);

-- 4) Credits earned by agencies (no cash; only usable against fixed fees — not wired yet).
create table if not exists public.agency_referral_credits (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  payment_id uuid not null unique references public.payments(id) on delete cascade,
  amount numeric(10,3) not null,
  status text not null default 'approved' check (status in ('approved','used','expired','void')),
  earned_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_amount numeric(10,3) not null default 0
);
create index if not exists agency_referral_credits_agency_idx on public.agency_referral_credits(agency_id);

-- RLS: on for all four. No direct writes from clients; everything goes through the functions below.
alter table public.referral_settings enable row level security;
alter table public.agency_referral_codes enable row level security;
alter table public.traveler_referrals enable row level security;
alter table public.agency_referral_credits enable row level security;
-- No select policies on purpose: agencies read only aggregates via my_referral(); travelers via my_referral_status().
revoke all on public.referral_settings, public.agency_referral_codes, public.traveler_referrals, public.agency_referral_credits from anon, authenticated;

-- Code generator: 6 chars, no look-alike letters.
create or replace function public.referral_new_code() returns text
language plpgsql volatile set search_path = public as $$
declare c text; a text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  loop
    c := '';
    for i in 1..6 loop c := c || substr(a, 1 + floor(random() * length(a))::int, 1); end loop;
    exit when not exists (select 1 from public.agency_referral_codes where code = c);
  end loop;
  return c;
end $$;
revoke all on function public.referral_new_code() from public, anon, authenticated;

-- Agency: submit / resubmit its Instagram post link (resets to pending).
create or replace function public.agency_referral_request(p_instagram_url text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a uuid := public.my_agency_id(); ok boolean;
begin
  if a is null then return jsonb_build_object('error','not_agency'); end if;
  select (active and verified) into ok from public.agencies where id = a;
  if not coalesce(ok,false) then return jsonb_build_object('error','agency_not_active'); end if;
  if coalesce(p_instagram_url,'') !~* '^https://(www\.)?instagram\.com/(p|reel|reels)/[A-Za-z0-9_-]+/?(\?.*)?$' then
    return jsonb_build_object('error','bad_url');
  end if;
  insert into public.agency_referral_codes (agency_id, code, instagram_url)
    values (a, public.referral_new_code(), p_instagram_url)
  on conflict (agency_id) do update
    set instagram_url = excluded.instagram_url, status = 'pending', review_note = null,
        submitted_at = now(), reviewed_at = null, reviewed_by = null;
  return jsonb_build_object('ok', true);
end $$;

-- Agency: own code + monthly aggregates only (no traveler names, contacts or bookings).
create or replace function public.my_referral() returns jsonb
language sql stable security definer set search_path = public as $$
  with a as (select public.my_agency_id() id), s as (select * from public.referral_settings)
  select case when (select id from a) is null then null else jsonb_build_object(
    'enabled', (select enabled from s),
    'reward_kwd', (select reward_kwd from s), 'months', (select attribution_months from s),
    'esim_pct', (select esim_discount_pct from s),
    'code', (select jsonb_build_object('code', case when status='approved' then code end, 'status', status,
               'instagram_url', instagram_url, 'note', review_note, 'submitted_at', submitted_at)
             from public.agency_referral_codes where agency_id = (select id from a)),
    'balance', (select coalesce(sum(amount - used_amount),0) from public.agency_referral_credits
                where agency_id = (select id from a) and status = 'approved' and expires_at > now()),
    'months_list', coalesce((select jsonb_agg(m order by m->>'month' desc) from (
        select jsonb_build_object('month', to_char(mo,'YYYY-MM'),
          'signups', (select count(*) from public.traveler_referrals r where r.agency_id = (select id from a) and date_trunc('month', r.redeemed_at) = mo),
          'credits', (select count(*) from public.agency_referral_credits c where c.agency_id = (select id from a) and date_trunc('month', c.earned_at) = mo),
          'credit_kwd', (select coalesce(sum(amount),0) from public.agency_referral_credits c where c.agency_id = (select id from a) and date_trunc('month', c.earned_at) = mo)) m
        from (select distinct date_trunc('month', redeemed_at) mo from public.traveler_referrals where agency_id = (select id from a)
              union select distinct date_trunc('month', earned_at) from public.agency_referral_credits where agency_id = (select id from a)) x) y), '[]'::jsonb)
  ) end;
$$;

-- Traveler: enter a code. Returns only "accepted" — never the agency name.
create or replace function public.redeem_referral_code(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); s public.referral_settings; p public.profiles; ag uuid; em text; ph text;
begin
  select * into s from public.referral_settings;
  if u is null then return jsonb_build_object('error','not_signed_in'); end if;
  if not s.enabled then return jsonb_build_object('error','closed'); end if;
  select * into p from public.profiles where id = u;
  if p.id is null or coalesce(p.role,'traveler') <> 'traveler' or p.agency_id is not null then return jsonb_build_object('error','not_allowed'); end if;
  if s.starts_at is null or p.created_at < s.starts_at then return jsonb_build_object('error','old_user'); end if;
  if now() > p.created_at + make_interval(days => s.redeem_window_days) then return jsonb_build_object('error','window_closed'); end if;
  if exists (select 1 from public.traveler_referrals where traveler_id = u) then return jsonb_build_object('error','already_set'); end if;
  if exists (select 1 from public.payments where traveler_id = u and status = 'paid' and not coalesce(is_test,false)) then return jsonb_build_object('error','has_booking'); end if;
  select agency_id into ag from public.agency_referral_codes where code = upper(trim(p_code)) and status = 'approved';
  if ag is null then return jsonb_build_object('error','bad_code'); end if;
  -- Self-referral: same email/phone as the agency or any of its staff, or a shared device (push token).
  select lower(email) into em from auth.users where id = u;
  ph := regexp_replace(coalesce(p.phone,''), '\D', '', 'g');
  if exists (select 1 from public.agencies a where a.id = ag and (lower(a.email) = em
               or (ph <> '' and right(regexp_replace(coalesce(a.phone,''),'\D','','g'), 8) = right(ph, 8))))
     or exists (select 1 from public.profiles sp join auth.users su on su.id = sp.id where sp.agency_id = ag
               and (lower(su.email) = em or (ph <> '' and right(regexp_replace(coalesce(sp.phone,''),'\D','','g'), 8) = right(ph, 8))))
     or exists (select 1 from public.push_tokens t1 join public.push_tokens t2 on t1.token = t2.token
               join public.profiles sp on sp.id = t2.user_id where t1.user_id = u and sp.agency_id = ag)
  then return jsonb_build_object('error','self_referral'); end if;
  -- (License holder / signatory civil-ID match needs data we do not keep on profiles; admin can void credits.)
  insert into public.traveler_referrals (traveler_id, agency_id, ends_at)
    values (u, ag, now() + make_interval(months => s.attribution_months));
  return jsonb_build_object('ok', true, 'esim_pct', s.esim_discount_pct,
                            'until', now() + make_interval(months => s.attribution_months));
end $$;

-- Traveler: own status (for the app badge «كود شريك مقبول»), no agency data.
create or replace function public.my_referral_status() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('accepted', r.traveler_id is not null, 'until', r.ends_at,
    'esim_pct', case when r.ends_at > now() then (select esim_discount_pct from public.referral_settings) else 0 end,
    'can_enter', r.traveler_id is null and (select enabled from public.referral_settings)
      and p.created_at >= coalesce((select starts_at from public.referral_settings), 'infinity')
      and now() <= p.created_at + make_interval(days => (select redeem_window_days from public.referral_settings))
      and not exists (select 1 from public.payments where traveler_id = p.id and status = 'paid' and not coalesce(is_test,false)))
  from public.profiles p left join public.traveler_referrals r on r.traveler_id = p.id where p.id = auth.uid();
$$;

-- eSIM price helper (NOT wired into esim-pay): 10% off, but never below cost + payment fee + min profit,
-- and never above the normal price.
create or replace function public.referral_esim_price(p_user uuid, p_price numeric, p_cost_kwd numeric, p_pay_fee_kwd numeric)
returns numeric language sql stable security definer set search_path = public as $$
  select case when exists (select 1 from public.traveler_referrals where traveler_id = p_user and ends_at > now())
              and (select enabled from public.referral_settings)
    then least(p_price, greatest(round(p_price * (1 - s.esim_discount_pct / 100), 3),
                                 round(p_cost_kwd + coalesce(p_pay_fee_kwd,0) + s.esim_min_profit_kwd, 3)))
    else p_price end
  from public.referral_settings s;
$$;
revoke all on function public.referral_esim_price(uuid, numeric, numeric, numeric) from public, anon, authenticated;

-- Credits: one per paid trip booking of a referred traveler, after the return date, while attributed.
-- Agency who delivered the booking does not matter. Add-ons/eSIM are not payments rows here, so they earn nothing.
create or replace function public.referral_accrue_credits() returns int
language plpgsql security definer set search_path = public as $$
declare s public.referral_settings; n int;
begin
  select * into s from public.referral_settings;
  if not s.enabled then return 0; end if;
  insert into public.agency_referral_credits (agency_id, payment_id, amount, expires_at)
  select r.agency_id, pm.id, s.reward_kwd, now() + make_interval(months => s.credit_valid_months)
  from public.payments pm
  join public.traveler_referrals r on r.traveler_id = pm.traveler_id
  join public.rfqs q on q.id = pm.rfq_id
  left join public.offers o on o.id = pm.offer_id
  where pm.status = 'paid' and not coalesce(pm.is_test,false)
    and pm.paid_at between r.redeemed_at and r.ends_at
    and coalesce(q.ret, q.depart) < current_date
    and coalesce(o.status,'') not in ('cancelled','refunded')   -- TODO: confirm the cancel/refund marker before approval
  on conflict (payment_id) do nothing;
  get diagnostics n = row_count;
  update public.agency_referral_credits set status = 'expired' where status = 'approved' and expires_at <= now();
  return n;
end $$;
revoke all on function public.referral_accrue_credits() from public, anon, authenticated;

-- Admin: list + review.
create or replace function public.admin_referrals() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when coalesce(public.my_role(),'') = 'admin' then coalesce((select jsonb_agg(jsonb_build_object(
    'agency_id', c.agency_id, 'agency', coalesce(a.name_ar, a.name), 'agency_code', a.code, 'code', c.code,
    'status', c.status, 'instagram_url', c.instagram_url, 'note', c.review_note, 'submitted_at', c.submitted_at,
    'travelers', (select count(*) from public.traveler_referrals r where r.agency_id = c.agency_id),
    'balance', (select coalesce(sum(amount - used_amount),0) from public.agency_referral_credits k where k.agency_id = c.agency_id and k.status='approved' and k.expires_at > now()))
    order by (c.status = 'pending') desc, c.submitted_at desc) from public.agency_referral_codes c join public.agencies a on a.id = c.agency_id), '[]'::jsonb) end;
$$;

create or replace function public.admin_referral_review(p_agency uuid, p_approve boolean, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(public.my_role(),'') <> 'admin' then return jsonb_build_object('error','not_admin'); end if;
  update public.agency_referral_codes set status = case when p_approve then 'approved' else 'rejected' end,
    review_note = nullif(trim(coalesce(p_note,'')),''), reviewed_at = now(), reviewed_by = auth.uid()
  where agency_id = p_agency;
  if not found then return jsonb_build_object('error','not_found'); end if;
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.agency_referral_request(text), public.my_referral(), public.redeem_referral_code(text),
  public.my_referral_status(), public.admin_referrals(), public.admin_referral_review(uuid, boolean, text) from public, anon;
grant execute on function public.agency_referral_request(text), public.my_referral(), public.redeem_referral_code(text),
  public.my_referral_status(), public.admin_referrals(), public.admin_referral_review(uuid, boolean, text) to authenticated;

-- Daily accrual (enable only after approval):
-- select cron.schedule('referral-accrue', '15 3 * * *', $$select public.referral_accrue_credits()$$);
