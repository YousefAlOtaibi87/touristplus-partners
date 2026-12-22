-- Transfer companies: own booking e-mails + cities/countries they cover, unconfirmed alert (Dec 22 2026, for 1.3.8).
-- Idempotent. Apply BEFORE deploying agency-mail v29 and the portal change.
alter table public.addon_providers add column if not exists booking_emails text not null default '';
alter table public.addon_providers add column if not exists coverage text not null default '';
alter table public.transfer_orders add column if not exists provider_id uuid references public.addon_providers(id);
alter table public.transfer_orders add column if not exists unconfirmed_alert_at timestamptz;
alter table public.transfer_settings add column if not exists confirm_hours integer not null default 12;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'transfer_settings_confirm_hours_chk') then
    alter table public.transfer_settings add constraint transfer_settings_confirm_hours_chk check (confirm_hours between 1 and 168);
  end if;
end $$;

-- Transfer companies can be switched on without an affiliate link (they get booking e-mails instead).
create or replace function public.admin_addon_provider_save(p_id uuid, p_service text, p_name text, p_offers text, p_status text, p_commission text, p_currency text, p_payout text, p_account_ref text, p_link text, p_note text, p_active boolean)
 returns uuid language plpgsql security definer set search_path to 'public' as $function$
declare v_id uuid; v_link text := nullif(btrim(coalesce(p_link, '')), '');
begin
  if public.my_role() <> 'admin' then raise exception 'Not allowed'; end if;
  if p_active and v_link is null and p_service <> 'transfer' then raise exception 'link_required'; end if;
  if p_id is null then
    insert into public.addon_providers(service, name, offers, status, commission, currency, payout, account_ref, link, admin_note, active, sort)
    values (p_service, btrim(p_name), coalesce(btrim(p_offers), ''), p_status, coalesce(btrim(p_commission), ''), coalesce(btrim(p_currency), ''),
      coalesce(btrim(p_payout), ''), coalesce(btrim(p_account_ref), ''), v_link, coalesce(p_note, ''), p_active,
      (select coalesce(max(sort), 0) + 1 from public.addon_providers where service = p_service))
    returning id into v_id;
  else
    update public.addon_providers set name = btrim(p_name), offers = coalesce(btrim(p_offers), ''), status = p_status,
      commission = coalesce(btrim(p_commission), ''), currency = coalesce(btrim(p_currency), ''), payout = coalesce(btrim(p_payout), ''),
      account_ref = coalesce(btrim(p_account_ref), ''), link = v_link, admin_note = coalesce(p_note, ''), active = p_active, updated_at = now()
    where id = p_id returning id into v_id;
  end if;
  return v_id;
end $function$;

create or replace function public.admin_transfer_provider_mails()
 returns table(id uuid, booking_emails text, coverage text) language plpgsql stable security definer set search_path to 'public' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'Not allowed'; end if;
  return query select p.id, p.booking_emails, p.coverage from public.addon_providers p where p.service = 'transfer';
end $$;

create or replace function public.admin_transfer_provider_mail_save(p_id uuid, p_emails text, p_coverage text)
 returns void language plpgsql security definer set search_path to 'public' as $$
declare v text;
begin
  if public.my_role() <> 'admin' then raise exception 'Not allowed'; end if;
  foreach v in array regexp_split_to_array(btrim(coalesce(p_emails, '')), '\s*[,;\s]\s*') loop
    if v <> '' and v !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'bad_email'; end if;
  end loop;
  update public.addon_providers set booking_emails = left(btrim(coalesce(p_emails, '')), 600),
    coverage = left(btrim(coalesce(p_coverage, '')), 600), updated_at = now()
  where id = p_id and service = 'transfer';
end $$;
revoke all on function public.admin_transfer_provider_mails() from public, anon;
revoke all on function public.admin_transfer_provider_mail_save(uuid, text, text) from public, anon;
grant execute on function public.admin_transfer_provider_mails() to authenticated;
grant execute on function public.admin_transfer_provider_mail_save(uuid, text, text) to authenticated;

-- Hourly: a paid transfer still waiting for the company after confirm_hours -> one alert to the ops inbox (info@).
create or replace function public.transfer_confirm_watch()
 returns integer language plpgsql security definer set search_path to 'public' as $$
declare n integer; h integer;
begin
  select coalesce(confirm_hours, 12) into h from public.transfer_settings where id = 1;
  with due as (
    update public.transfer_orders set unconfirmed_alert_at = now()
    where status = 'awaiting_supplier' and unconfirmed_alert_at is null and paid_at is not null
      and paid_at < now() - make_interval(hours => coalesce(h, 12))
    returning id)
  insert into public.agency_mails (kind, data, status) select 'transfer_unconfirmed', jsonb_build_object('order', id), 'pending' from due;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.transfer_confirm_watch() from public, anon, authenticated;
select cron.schedule('transfer-confirm-watch', '7 * * * *', 'select public.transfer_confirm_watch()')
where not exists (select 1 from cron.job where jobname = 'transfer-confirm-watch');

-- Check
select column_name from information_schema.columns where table_schema = 'public'
  and ((table_name = 'addon_providers' and column_name in ('booking_emails', 'coverage'))
    or (table_name = 'transfer_orders' and column_name in ('provider_id', 'unconfirmed_alert_at'))
    or (table_name = 'transfer_settings' and column_name = 'confirm_hours'));
