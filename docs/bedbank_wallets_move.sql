-- نقل بنوك الغرف من «الخدمات الإضافية» لصفحة «أرصدة بنوك الغرف». 1/1/2027
-- إضافي فقط: ما ينحذف شي من addon_providers (الصفوف تبقى أرشيف، مطفية كما هي، والصفحة تخفيها).
-- «مفعّل/موقوف» هني للمتابعة الداخلية بس، وما يظهر أي شي للمسافرين.
-- Idempotent.

alter table public.bedbank_wallets add column if not exists provider_id uuid unique references public.addon_providers(id) on delete set null;
alter table public.bedbank_wallets add column if not exists status text not null default 'pending';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'bedbank_wallets_status_chk') then
    alter table public.bedbank_wallets add constraint bedbank_wallets_status_chk check (status in ('pending','applied','approved','rejected','cancelled'));
  end if;
end $$;

insert into public.bedbank_wallets (name, currency, alert_threshold, source, notes, active, status, provider_id)
select p.name, 'EUR', 0, 'manual', nullif(p.admin_note, ''), coalesce(p.active, false),
       case when p.status in ('pending','applied','approved','rejected','cancelled') then p.status else 'pending' end, p.id
from public.addon_providers p
where p.service = 'bedbanks'
on conflict do nothing;

create or replace view public.bedbank_wallet_balances with (security_invoker = true) as
select w.id, w.name, w.currency, w.alert_threshold, w.source, w.notes, w.active,
  coalesce(sum(x.signed_amount), 0)::numeric(14,3) as balance,
  coalesce(sum(x.amount) filter (where x.kind = 'topup'), 0)::numeric(14,3) as total_deposited,
  coalesce(sum(x.amount) filter (where x.kind = 'booking_debit'), 0)::numeric(14,3) as total_spent,
  coalesce(sum(x.amount) filter (where x.kind = 'refund'), 0)::numeric(14,3) as total_refunded,
  greatest(w.updated_at, max(x.created_at)) as last_update,
  coalesce(sum(x.signed_amount), 0) < w.alert_threshold as low,
  w.status, w.provider_id, w.updated_at
from public.bedbank_wallets w
left join public.bedbank_wallet_tx x on x.wallet_id = w.id
group by w.id;

-- تحقق:
-- select name, status, active, currency, left(notes, 60) from public.bedbank_wallet_balances order by name;
