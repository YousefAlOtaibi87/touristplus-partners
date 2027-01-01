-- Provider pages (admin): booking method, cancellation policy, contact, coverage for non-transfer services.
-- Additive and idempotent. Admin only through my_role() = 'admin' (same as admin_addon_provider_save). No prices or payments.
alter table public.addon_providers add column if not exists booking_method text
  check (booking_method is null or booking_method in ('api','email','manual','affiliate'));
alter table public.addon_providers add column if not exists cancel_policy text not null default '';
alter table public.addon_providers add column if not exists contact text not null default '';
alter table public.addon_providers add column if not exists coverage_text text not null default '';

create or replace function public.admin_addon_provider_extra()
returns table(id uuid, booking_method text, cancel_policy text, contact text, coverage_text text, updated_at timestamptz)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'Not allowed'; end if;
  return query select p.id, p.booking_method, p.cancel_policy, p.contact, p.coverage_text, p.updated_at from public.addon_providers p;
end $$;

create or replace function public.admin_addon_provider_extra_save(p_id uuid, p_booking_method text, p_cancel_policy text, p_contact text, p_coverage_text text)
returns void language plpgsql security definer set search_path to 'public' as $$
begin
  if public.my_role() <> 'admin' then raise exception 'Not allowed'; end if;
  update public.addon_providers set booking_method = nullif(btrim(coalesce(p_booking_method,'')),''),
    cancel_policy = coalesce(btrim(p_cancel_policy),''), contact = coalesce(btrim(p_contact),''),
    coverage_text = case when p_coverage_text is null then coverage_text else btrim(p_coverage_text) end,
    updated_at = now() where id = p_id;
end $$;

revoke all on function public.admin_addon_provider_extra() from public, anon;
revoke all on function public.admin_addon_provider_extra_save(uuid, text, text, text, text) from public, anon;
grant execute on function public.admin_addon_provider_extra() to authenticated;
grant execute on function public.admin_addon_provider_extra_save(uuid, text, text, text, text) to authenticated;
