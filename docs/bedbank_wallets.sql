-- أرصدة بنوك الغرف (لوحة الإدارة) — للمدير بس. 1/1/2027
-- المرحلة 1 يدوي؛ المرحلة 2 أي ربط API يكتب بنفس الجداول (source = 'api').
-- ما يلمس الدفع ولا payments ولا الأسعار. ما فيه حذف للحركات: التصحيح بحركة «تعديل».
-- Idempotent.

create table if not exists public.bedbank_wallets (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) between 1 and 120),
  currency text not null default 'EUR' check (currency ~ '^[A-Z]{3}$'),
  alert_threshold numeric(14,3) not null default 0 check (alert_threshold >= 0),
  source text not null default 'manual' check (source in ('manual','api')),
  external_ref text,            -- معرّف الحساب عند البنك (للربط لاحقاً)
  notes text check (length(notes) <= 2000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bedbank_wallet_tx (
  id bigint generated always as identity primary key,
  wallet_id uuid not null references public.bedbank_wallets(id) on delete restrict,
  kind text not null check (kind in ('topup','booking_debit','refund','adjustment')),
  amount numeric(14,3) not null,
  signed_amount numeric(14,3) generated always as (case when kind = 'booking_debit' then -amount else amount end) stored,
  occurred_at timestamptz not null default now(),
  reference text check (length(reference) <= 200),
  notes text check (length(notes) <= 1000),
  source text not null default 'manual' check (source in ('manual','api')),
  external_id text,             -- رقم الحركة عند البنك (يمنع التكرار بالربط)
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  constraint bedbank_tx_amount_chk check ((kind = 'adjustment' and amount <> 0) or (kind <> 'adjustment' and amount > 0))
);
create index if not exists bedbank_wallet_tx_wallet_idx on public.bedbank_wallet_tx (wallet_id, occurred_at desc);
create unique index if not exists bedbank_wallet_tx_ext_uidx on public.bedbank_wallet_tx (wallet_id, external_id) where external_id is not null;

-- الرصيد يتحسب من الحركات
create or replace view public.bedbank_wallet_balances with (security_invoker = true) as
select w.id, w.name, w.currency, w.alert_threshold, w.source, w.notes, w.active,
  coalesce(sum(x.signed_amount), 0)::numeric(14,3) as balance,
  coalesce(sum(x.amount) filter (where x.kind = 'topup'), 0)::numeric(14,3) as total_deposited,
  coalesce(sum(x.amount) filter (where x.kind = 'booking_debit'), 0)::numeric(14,3) as total_spent,
  coalesce(sum(x.amount) filter (where x.kind = 'refund'), 0)::numeric(14,3) as total_refunded,
  greatest(w.updated_at, max(x.created_at)) as last_update,
  coalesce(sum(x.signed_amount), 0) < w.alert_threshold as low
from public.bedbank_wallets w
left join public.bedbank_wallet_tx x on x.wallet_id = w.id
group by w.id;

alter table public.bedbank_wallets enable row level security;
alter table public.bedbank_wallet_tx enable row level security;

drop policy if exists bedbank_wallets_admin on public.bedbank_wallets;
create policy bedbank_wallets_admin on public.bedbank_wallets for all to authenticated
  using (coalesce(public.my_role(), '') = 'admin') with check (coalesce(public.my_role(), '') = 'admin');

drop policy if exists bedbank_tx_admin_select on public.bedbank_wallet_tx;
create policy bedbank_tx_admin_select on public.bedbank_wallet_tx for select to authenticated
  using (coalesce(public.my_role(), '') = 'admin');
drop policy if exists bedbank_tx_admin_insert on public.bedbank_wallet_tx;
create policy bedbank_tx_admin_insert on public.bedbank_wallet_tx for insert to authenticated
  with check (coalesce(public.my_role(), '') = 'admin' and source = 'manual');
-- لا update ولا delete على الحركات (سجل ثابت).

revoke all on public.bedbank_wallets, public.bedbank_wallet_tx, public.bedbank_wallet_balances from anon;
revoke update, delete, truncate, references, trigger on public.bedbank_wallet_tx from authenticated;
revoke delete, truncate, references, trigger on public.bedbank_wallets from authenticated;
grant select, insert, update on public.bedbank_wallets to authenticated;
grant select, insert on public.bedbank_wallet_tx to authenticated;
grant select on public.bedbank_wallet_balances to authenticated;

create or replace function public.bedbank_wallets_touch() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists bedbank_wallets_touch on public.bedbank_wallets;
create trigger bedbank_wallets_touch before update on public.bedbank_wallets for each row execute function public.bedbank_wallets_touch();

-- تحقق:
-- select tablename, rowsecurity from pg_tables where tablename like 'bedbank%';
-- select * from public.bedbank_wallet_balances;

-- 1/1/2027: GlobalTix (رصيد Credits مسبق بالدرهم، الحين صفر). بدون حركات ولا أسعار.
insert into public.bedbank_wallets (name, currency, external_ref, notes)
values ('GlobalTix', 'AED', 'Partner 24580', 'رصيد Credits مسبق — الحجز يدوي من partner.globaltix.com ويحتاج رصيد مشحون')
on conflict (name) do nothing;
