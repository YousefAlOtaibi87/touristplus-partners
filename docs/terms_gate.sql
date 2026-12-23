-- Agreement Art. 14(4): an agency may not submit new offers (or publish special offers) before it accepts
-- the latest published agreement electronically. Re-attaches the existing public.terms_gate() function
-- (it raises 'terms_outdated'; app.js / extra.js already show a clear Arabic message for it).
-- NOT APPLIED. Run only after Yousef approves. Effect at once: any active agency that has not signed the
-- latest partner_terms version cannot add offers/packages until it signs (on 23/12: 2 active agencies, both outdated).
-- Idempotent.
drop trigger if exists terms_gate on public.offers;
create trigger terms_gate before insert on public.offers
  for each row execute function public.terms_gate();
drop trigger if exists terms_gate on public.packages;
create trigger terms_gate before insert on public.packages
  for each row execute function public.terms_gate();
-- Verify:
-- select tgname, tgrelid::regclass::text from pg_trigger where tgfoid = 'public.terms_gate'::regproc;
-- Undo:
-- drop trigger if exists terms_gate on public.offers; drop trigger if exists terms_gate on public.packages;
