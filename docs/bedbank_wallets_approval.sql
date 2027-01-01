-- بنوك الغرف: خانة «الاتفاق معتمد» (ما ينفع التفعيل قبلها) + العملة من الاتفاق + إلغاء بنوك الغرف من الخدمات الإضافية. 1/1/2027
-- ما ينحذف شي: صفوف addon_providers تصير «ملغاة» ومطفية.
-- Idempotent.

alter table public.bedbank_wallets add column if not exists agreement_approved boolean not null default false;
alter table public.bedbank_wallets add column if not exists agreement_approved_at timestamptz;
alter table public.bedbank_wallets add column if not exists currency_confirmed boolean not null default false;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'bedbank_wallets_active_needs_approval') then
    alter table public.bedbank_wallets add constraint bedbank_wallets_active_needs_approval check (not active or agreement_approved);
  end if;
end $$;

-- العملة حسب الاتفاق (اللي تأكدت فقط)
update public.bedbank_wallets set currency = 'USD', currency_confirmed = true,
  notes = coalesce(notes || E'\n', '') || '1 يناير 2027: العملة دولار (USD) — شروط Bonotel 30/12: أسعار NET بالدولار.'
where name = 'Bonotel' and not currency_confirmed;
update public.bedbank_wallets set currency = 'EUR', currency_confirmed = true,
  notes = coalesce(notes || E'\n', '') || '1 يناير 2027: العملة يورو (EUR) — طلبوا العربون 5,000 يورو (28/12).'
where name = 'Travellanda' and not currency_confirmed;

create or replace view public.bedbank_wallet_balances with (security_invoker = true) as
select w.id, w.name, w.currency, w.alert_threshold, w.source, w.notes, w.active,
  coalesce(sum(x.signed_amount), 0)::numeric(14,3) as balance,
  coalesce(sum(x.amount) filter (where x.kind = 'topup'), 0)::numeric(14,3) as total_deposited,
  coalesce(sum(x.amount) filter (where x.kind = 'booking_debit'), 0)::numeric(14,3) as total_spent,
  coalesce(sum(x.amount) filter (where x.kind = 'refund'), 0)::numeric(14,3) as total_refunded,
  greatest(w.updated_at, max(x.created_at)) as last_update,
  coalesce(sum(x.signed_amount), 0) < w.alert_threshold as low,
  w.status, w.provider_id, w.updated_at,
  w.agreement_approved, w.agreement_approved_at, w.currency_confirmed
from public.bedbank_wallets w
left join public.bedbank_wallet_tx x on x.wallet_id = w.id
group by w.id;

-- إلغاء بنوك الغرف من الخدمات الإضافية (انتقلت لصفحتها)
update public.addon_providers set status = 'cancelled', active = false,
  admin_note = coalesce(admin_note || E'\n', '') || '1 يناير 2027: انتقل لصفحة «أرصدة بنوك الغرف» وانلغى من الخدمات الإضافية.'
where service = 'bedbanks' and status <> 'cancelled';
update public.addon_services set active = false where key = 'bedbanks';

-- تحقق:
-- select name, currency, currency_confirmed, agreement_approved, active from public.bedbank_wallet_balances order by name;
