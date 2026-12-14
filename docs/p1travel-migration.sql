-- P1 Travel (Partnerize) — football tickets add-on. NOT APPLIED. Run only after Yousef approves.
-- 1) Track each placement: links may carry {adref}; clicks record the placement.
alter table public.addon_clicks add column if not exists place text;

create or replace function public.addon_place(p_place text, p_service text)
returns text language sql immutable as $$
  select left(regexp_replace(lower(coalesce(nullif(btrim(p_place), ''), 'app-' || p_service)), '[^a-z0-9_-]', '-', 'g'), 40)
$$;

create or replace function public.addon_open_provider(p_id uuid, p_place text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare p public.addon_providers; v_sub text; v_place text;
begin
  select * into p from public.addon_providers where id = p_id;
  if p.id is null or not p.active or p.status <> 'approved' or coalesce(p.link,'') = '' then return null; end if;
  v_sub := 'ttp' || left(replace(coalesce(auth.uid()::text, 'guest'), '-', ''), 12);
  v_place := public.addon_place(p_place, p.service);
  insert into public.addon_clicks(service, traveler_id, provider_id, place) values (p.service, auth.uid(), p.id, v_place);
  return replace(replace(p.link, '{sub}', v_sub), '{adref}', v_place);
end $function$;

-- The current app (v1.3.5) calls the one-argument version: keep it, placement defaults to "app-<service>".
create or replace function public.addon_open_provider(p_id uuid)
returns text language sql security definer set search_path to 'public' as $$
  select public.addon_open_provider(p_id, null)
$$;

create or replace function public.addon_open(p_key text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare s public.addon_services; v_sub text; v_place text;
begin
  select * into s from public.addon_services where key = p_key;
  if s.key is null or not s.active or s.link is null then return null; end if;
  v_sub := 'ttp' || left(replace(coalesce(auth.uid()::text, 'guest'), '-', ''), 12);
  v_place := public.addon_place(null, p_key);
  insert into public.addon_clicks(service, traveler_id, place) values (p_key, auth.uid(), v_place);
  return replace(replace(s.link, '{sub}', v_sub), '{adref}', v_place);
end $function$;

grant execute on function public.addon_open_provider(uuid, text) to anon, authenticated;

-- 2) P1 Travel row: approved, link template ready, kept OFF until Yousef switches it on before launch.
-- camref 1101l6A2Ye = P1 Travel (default, English) campaign, read from Partnerize Tracking page 14 Dec 2026.
update public.addon_providers set
  status = 'approved',
  link = 'https://p1travel.prf.hn/click/camref:1101l6A2Ye/pubref:{sub}/adref:{adref}',
  active = false,
  admin_note = admin_note || E'\n✅ وافقوا على الانضمام في Partnerize (14 ديسمبر 2026). يبون adref خاص لكل مكان بالتطبيق. نبلغهم لما يشتغل القسم في يناير.'
where id = '8dc61fae-1001-4fc0-a6ef-c93de78d87a4';
