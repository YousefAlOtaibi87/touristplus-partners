// MyFatoorah tripartite agreement (official MyFatoorah form, Arabic, August 2024).
// The blank official template (docs/myfatoorah-tripartite-template.docx) is filled in the browser with
// the agency's registration data, so the owner can sign it as party two and send it to MyFatoorah.
// Party two is the company that runs the app (not the app name). Bank details come from the agency's
// own application (readable only by that agency and by admins under RLS).
const PARTY2 = {
  name: 'شركة واي اي او لإدارة المشاريع (تطبيق TheTouristPlus)',
  signer: 'يوسف عبدالله لاحق العتيبي',
  email: 'bo_yucuob@hotmail.com',
};
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const xml = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ymd = (d) => { const x = new Date(d); return `${x.getFullYear()}/${String(x.getMonth() + 1).padStart(2, '0')}/${String(x.getDate()).padStart(2, '0')}`; };

let zipLib = null;
export function loadZip() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  if (zipLib) return zipLib;
  zipLib = new Promise((ok, bad) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    s.onload = () => ok(window.JSZip);
    s.onerror = () => { zipLib = null; bad(new Error('zip_load')); };
    document.head.appendChild(s);
  });
  return zipLib;
}

// Builds the filled agreement: { blob, name } or { error }.
export async function buildTripartite(sb, agencyId) {
  const [{ data: app, error: e1 }, { data: ag, error: e2 }, { data: ps, error: e3 }] = await Promise.all([
    sb.from('partner_applications').select('company_name, company_name_ar, signatory_name, owner_name, email, bank_name, account_holder, iban').eq('agency_id', agencyId).maybeSingle(),
    sb.from('agencies').select('name, name_ar, email, mf_tri_signer, mf_tri_signed_at').eq('id', agencyId).maybeSingle(),
    sb.from('platform_settings').select('mf_contract_date').eq('id', 1).maybeSingle(),
  ]);
  if (e1 || e2 || e3 || !ag) return { error: 'load' };
  const signedAt = ag.mf_tri_signed_at ? new Date(ag.mf_tri_signed_at) : new Date();
  const v = {
    DAY: DAYS[signedAt.getDay()],
    DATE: ymd(signedAt),
    P2_NAME: PARTY2.name, P2_SIGNER: PARTY2.signer, P2_EMAIL: PARTY2.email,
    P3_NAME: app?.company_name_ar || ag.name_ar || app?.company_name || ag.name || '',
    P3_SIGNER: ag.mf_tri_signer || app?.signatory_name || app?.owner_name || '',
    P3_EMAIL: app?.email || ag.email || '',
    MF_DATE: ps?.mf_contract_date ? ymd(ps.mf_contract_date) : '',
    P3_ACTIVITY: 'وكالة سفر وسياحة',
    BANK_HOLDER: app?.account_holder || '', BANK_NAME: app?.bank_name || '', IBAN: app?.iban || '',
    P3_ESIGN: ag.mf_tri_signed_at ? `وقّع الطرف الثالث إلكترونياً عبر بوابة شركاء TheTouristPlus: ${ag.mf_tri_signer || ''} — ${ymd(ag.mf_tri_signed_at)}` : '',
  };
  let JSZip;
  try { JSZip = await loadZip(); } catch { return { error: 'zip' }; }
  const res = await fetch('docs/myfatoorah-tripartite-template.docx?v=1');
  if (!res.ok) return { error: 'template' };
  const zip = await JSZip.loadAsync(await res.arrayBuffer());
  let doc = await zip.file('word/document.xml').async('string');
  for (const [k, val] of Object.entries(v)) doc = doc.split(`{{${k}}}`).join(xml(val));
  zip.file('word/document.xml', doc);
  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  return { blob, name: `MyFatoorah-Tripartite-${(ag.name || 'agency').replace(/[^\w-]+/g, '_').slice(0, 40)}.docx` };
}

export function saveBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// Returns null on success, or an error key.
export async function downloadTripartite(sb, agencyId) {
  const r = await buildTripartite(sb, agencyId);
  if (r.error) return r.error;
  saveBlob(r.blob, r.name);
  return null;
}
