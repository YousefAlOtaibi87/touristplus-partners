-- Drop legacy commission % settings (agreement uses fixed fees only). Yousef's direct order 23/12.
-- Payments already use offer_fee/extra_fee (fixed bands); these columns are unused for money.
begin;
CREATE OR REPLACE FUNCTION public.admin_control()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'cron'
AS $function$
declare s public.platform_settings; v_jobs jsonb;
begin
  if coalesce(public.my_role(), '') <> 'admin' then raise exception 'Not allowed'; end if;
  select * into s from public.platform_settings where id = 1;
  select coalesce(jsonb_agg(x order by x->>'job'), '[]'::jsonb) into v_jobs from (
    select jsonb_build_object('job', j.jobname, 'schedule', j.schedule, 'active', j.active,
      'last_status', (select d.status from cron.job_run_details d where d.jobid = j.jobid order by d.start_time desc limit 1),
      'last_run', (select d.start_time from cron.job_run_details d where d.jobid = j.jobid order by d.start_time desc limit 1),
      'fails_24h', (select count(*) from cron.job_run_details d where d.jobid = j.jobid and d.status = 'failed' and d.start_time > now() - interval '24 hours')) x
    from cron.job j) t;
  return jsonb_build_object(
    'kpi', jsonb_build_object(
      'travelers', (select count(*) from public.profiles where role = 'traveler'),
      'travelers_7d', (select count(*) from public.profiles p join auth.users u on u.id = p.id where p.role = 'traveler' and u.created_at > now() - interval '7 days'),
      'agencies_active', (select count(*) from public.agencies where coalesce(status, 'active') = 'active' and active),
      'agencies_suspended', (select count(*) from public.agencies where status = 'suspended'),
      'applications_pending', public.admin_pending_applications(),
      'requests', (select count(*) from public.rfqs),
      'requests_open', (select count(*) from public.rfqs where status = 'open' and closes_at > now()),
      'offers', (select count(*) from public.offers),
      'bookings_paid', (select count(*) from public.payments where status = 'paid' and not is_test),
      'revenue', (select coalesce(sum(amount), 0) from public.payments where status = 'paid' and not is_test),
      'revenue_30d', (select coalesce(sum(amount), 0) from public.payments where status = 'paid' and not is_test and paid_at > now() - interval '30 days'),
      'commission', (select coalesce(sum(commission), 0) from public.payments where status = 'paid' and not is_test),
      'listing_fees', (select coalesce(sum(amount), 0) from public.package_promotions where status = 'paid' and not is_test),
      'special_offers_live', (select count(*) from public.packages where active and featured_until > now()),
      'free_nights_given', (select count(*) from public.traveler_rewards),
      'esim_orders', (select count(*) from public.esim_orders where status = 'ready' and not is_test),
      'push_devices', (select count(*) from public.push_tokens)),
    'health', jsonb_build_object(
      'jobs', v_jobs,
      'push_pending', (select count(*) from public.notifications where status = 'pending' and send_after < now() - interval '5 minutes'),
      'mail_pending', (select count(*) from public.agency_mails where status = 'pending' and created_at < now() - interval '5 minutes'),
      'db_size_mb', round(pg_database_size(current_database()) / 1048576.0, 1)),
    'security', jsonb_build_object(
      'payments_mode', case when exists (select 1 from public.payment_events where not is_test and at > now() - interval '30 days') then 'live'
                            when exists (select 1 from public.payments where not is_test and status = 'paid') then 'live' else 'test' end,
      'payments_review', (select count(*) from public.payments where status = 'review'),
      'alerts_7d', (select count(*) from public.payment_events where at > now() - interval '7 days'
                     and kind in ('MISMATCH','BAD_SIGNATURE','UNKNOWN_INVOICE','rate_limited','error','settle_error') and reviewed_at is null),
      'alerts', (select coalesce(jsonb_agg(e order by e.at desc), '[]'::jsonb) from (
                   select at, source, kind, ref, data from public.payment_events
                    where kind in ('MISMATCH','BAD_SIGNATURE','UNKNOWN_INVOICE','rate_limited','error','settle_error') and reviewed_at is null
                    order by at desc limit 15) e),
      'admins', (select count(*) from public.profiles where role = 'admin')),
    'settings', jsonb_build_object(
      'promo_plans', s.promo_plans, 'max_offers', s.max_offers, 'payment_provider', s.payment_provider, 'level_rules', s.level_rules, 'mf_contract_ref', s.mf_contract_ref, 'mf_contract_date', s.mf_contract_date, 'mf_fees', s.mf_fees, 'intro_enabled', s.intro_enabled, 'intro_days', s.intro_days,
      'intro_active', (select count(*) from public.agencies a where public.agency_intro_until(a.id) > now()), 'free_night_limit', s.free_night_limit, 'free_night_share', s.free_night_share, 'free_night_enabled', s.free_night_enabled,
      'free_night_nights', s.free_night_nights, 'free_night_days', s.free_night_days, 'free_night_block_weekend', s.free_night_block_weekend,
      'free_night_block_holidays', s.free_night_block_holidays, 'free_night_holidays', s.free_night_holidays, 'payment_test_emails', to_jsonb(s.payment_test_emails), 'whatsapp_login', s.whatsapp_login));
end $function$;
CREATE OR REPLACE FUNCTION public.admin_update_settings(p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v numeric; e text; emails text[] := null; plans jsonb := null; k text;
begin
  if coalesce(public.my_role(), '') <> 'admin' then raise exception 'Not allowed'; end if;
  if p ? 'plans' then
    plans := '[]'::jsonb;
    foreach k in array array['week','month','quarter'] loop
      v := (p->'plans'->>k)::numeric;
      if v is null or v < 0 or v > 1000 then raise exception 'bad_fee_%', k; end if;
      plans := plans || jsonb_build_object('key', k, 'days', case k when 'week' then 7 when 'month' then 30 else 90 end, 'fee', v);
    end loop;
  end if;
  if p ? 'intro_days' and ((p->>'intro_days')::int not between 0 and 730) then raise exception 'bad_intro_days'; end if;
  if p ? 'level_rules' and (p->'level_rules'->'silver' is null or p->'level_rules'->'gold' is null) then raise exception 'bad_levels'; end if;
  if p ? 'max_offers' and ((p->>'max_offers')::int not between 1 and 10) then raise exception 'bad_max_offers'; end if;
  if p ? 'free_night_nights' and ((p->>'free_night_nights')::int not between 1 and 60) then raise exception 'bad_nights'; end if;
  if p ? 'free_night_days' and ((p->>'free_night_days')::int not between 1 and 1095) then raise exception 'bad_days'; end if;
  if p ? 'free_night_holidays' and jsonb_typeof(p->'free_night_holidays') <> 'array' then raise exception 'bad_holidays'; end if;
  if p ? 'free_night_share' and ((p->>'free_night_share')::numeric not between 0 and 100) then raise exception 'bad_share'; end if;
  if p ? 'free_night_limit' and ((p->>'free_night_limit')::int not between 0 and 100000) then raise exception 'bad_limit'; end if;
  if p ? 'payment_test_emails' then
    select array_agg(distinct lower(trim(x))) into emails from jsonb_array_elements_text(p->'payment_test_emails') x where trim(x) <> '';
    emails := coalesce(emails, '{}');
    if array_length(emails, 1) > 20 then raise exception 'too_many_testers'; end if;
    foreach e in array emails loop
      if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'bad_email'; end if;
    end loop;
  end if;
  update public.platform_settings set
    promo_plans = coalesce(plans, promo_plans),
    max_offers = coalesce((p->>'max_offers')::int, max_offers),
    level_rules = coalesce(p->'level_rules', level_rules),
    intro_enabled = coalesce((p->>'intro_enabled')::boolean, intro_enabled),
    intro_days = coalesce((p->>'intro_days')::int, intro_days),
    free_night_limit = coalesce((p->>'free_night_limit')::int, free_night_limit),
    free_night_share = coalesce((p->>'free_night_share')::numeric, free_night_share),
    free_night_enabled = coalesce((p->>'free_night_enabled')::boolean, free_night_enabled),
    free_night_nights = coalesce((p->>'free_night_nights')::int, free_night_nights),
    free_night_days = coalesce((p->>'free_night_days')::int, free_night_days),
    free_night_block_weekend = coalesce((p->>'free_night_block_weekend')::boolean, free_night_block_weekend),
    free_night_block_holidays = coalesce((p->>'free_night_block_holidays')::boolean, free_night_block_holidays),
    free_night_holidays = coalesce(p->'free_night_holidays', free_night_holidays),
    payment_test_emails = coalesce(emails, payment_test_emails),
    whatsapp_login = coalesce((p->>'whatsapp_login')::boolean, whatsapp_login)
  where id = 1;
  return (public.admin_control())->'settings';
end $function$;
CREATE OR REPLACE FUNCTION public.my_level()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_ag uuid := public.my_agency_id(); s public.platform_settings; a public.agencies;
begin
  if v_ag is null then return null; end if;
  select * into s from public.platform_settings where id = 1;
  select * into a from public.agencies where id = v_ag;
  return jsonb_build_object('level', a.level, 'updated_at', a.level_updated_at, 'note', a.level_note,
    'facts', public.agency_level_facts(v_ag), 'rules', s.level_rules,
    'intro', jsonb_build_object('on', coalesce(public.agency_intro_until(v_ag) > now(), false), 'until', public.agency_intro_until(v_ag)),
    'free_ads_max', coalesce((s.level_rules->'gold'->>'free_ads_max')::int, 0),
    'free_ads_live', (select count(distinct pp.package_id) from public.package_promotions pp where pp.agency_id = v_ag and pp.payment_id = 'gold_free' and pp.ends_at > now()));
end $function$;
CREATE OR REPLACE FUNCTION public.admin_intro_list()
 RETURNS TABLE(id uuid, intro_until timestamp with time zone, custom boolean, rate numeric)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if coalesce(public.my_role(), '') <> 'admin' then raise exception 'Not allowed'; end if;
  return query select a.id, public.agency_intro_until(a.id), a.intro_until is not null, null::numeric from public.agencies a;
end $function$;
drop function if exists public.agency_rfq_rate(uuid);
alter table public.platform_settings drop column if exists commission_tiers, drop column if exists extra_commission, drop column if exists intro_commission, drop column if exists promo_commission, drop column if exists commission_min_kd, drop column if exists commission_min_pct, drop column if exists package_commission, drop column if exists founders_commission, drop column if exists extra_package_commission;
commit;
