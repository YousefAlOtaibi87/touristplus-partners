-- NOT RUN. Publishes the partner agreement "الإصدار 2 — ديسمبر 2026" as the next partner_terms version.
-- Run only after Yousef approves. Effects once run: new agencies sign it at registration and the
-- send-contract PDF uses it; already-approved agencies see the "review & sign" banner
-- (deemed accepted 30 days after publishing). Older versions stay in partner_terms (archive).
-- Easier alternative: admin → الاتفاقية → paste agreements/partner-agreement-v2-2026-12.md → «نشر نسخة جديدة».
-- Body is loaded from the md file by: psql -v body="$(cat agreements/partner-agreement-v2-2026-12.md)" -f agreements/publish-v2.sql
insert into public.partner_terms (version, body)
select coalesce(max(version), 0) + 1, :'body' from public.partner_terms
where not exists (select 1 from public.partner_terms where body = :'body');
