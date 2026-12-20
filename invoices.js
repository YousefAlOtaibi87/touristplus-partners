// Agency invoices page: invoices the platform issues to the agency (featured-ad fees). Printable one by one.
export function installInvoices(ctx) {
  const { sb, t, esc, fmtDate, shell } = ctx;
  const STR = {
    ar: { navInvoices: 'فواتيري', invTitle: 'فواتيري', invSub: 'الفواتير اللي تصدرها TheTouristPlus لمكتبك (مثل رسوم الإعلان المميز). كل فاتورة توصلك على إيميل المكتب بعد الدفع.',
      invNo: 'رقم الفاتورة', invDate: 'التاريخ', invDesc: 'الوصف', invAmount: 'المبلغ', invNone: 'ما عندك فواتير للحين.', invPrint: 'عرض وطباعة',
      invAd: 'رسوم إعلان مميز للعرض: {p}', invAdPeriod: '{d} يوم · من {a} إلى {b}', invPayRef: 'رقم عملية الدفع', invTotal: 'الإجمالي المدفوع', invHead: 'فاتورة', invTo: 'المكتب' },
    en: { navInvoices: 'My invoices', invTitle: 'My invoices', invSub: 'Invoices TheTouristPlus issues to your agency (such as featured-ad fees). Each one is also e-mailed to your agency after payment.',
      invNo: 'Invoice no.', invDate: 'Date', invDesc: 'Description', invAmount: 'Amount', invNone: 'No invoices yet.', invPrint: 'View & print',
      invAd: 'Featured-ad fee for offer: {p}', invAdPeriod: '{d} days · {a} to {b}', invPayRef: 'Payment ref.', invTotal: 'Total paid', invHead: 'Invoice', invTo: 'Agency' },
  };
  Object.keys(STR).forEach((l) => Object.assign(ctx.STR[l], STR[l]));
  const kd = (n) => `${Number(n || 0).toFixed(3)} KWD`;
  let list = [], issuer = null;

  function desc(i) {
    const L = i.lines || {};
    if (L.type === 'ad') return { main: t('invAd', { p: L.package || '' }), sub: t('invAdPeriod', { d: L.days || '', a: fmtDate(L.starts_at), b: fmtDate(L.ends_at) }) };
    return { main: L.type || '', sub: '' };
  }

  async function viewInvoices() {
    const [{ data, error }, { data: s }] = await Promise.all([sb.rpc('agency_invoices'), sb.rpc('my_invoices')]);
    if (error) return shell('invoices', `<p class="notice bad">${esc(t('errGeneric'))}</p>`);
    list = data || []; issuer = s?.issuer || null;
    const rows = list.map((i, n) => { const d = desc(i);
      return `<tr><td dir="ltr"><b>${esc(i.no)}</b></td><td>${esc(fmtDate(i.date))}</td><td>${esc(d.main)}<br><span class="muted small">${esc(d.sub)}</span></td><td dir="ltr">${esc(kd(i.amount))}</td>
        <td><button class="btn ghost small" type="button" data-inv-print="${n}">${esc(t('invPrint'))}</button></td></tr>`; }).join('');
    shell('invoices', `<h1>${esc(t('invTitle'))}</h1><p class="muted">${esc(t('invSub'))}</p>
      ${list.length ? `<div class="card"><table class="table"><thead><tr><th>${esc(t('invNo'))}</th><th>${esc(t('invDate'))}</th><th>${esc(t('invDesc'))}</th><th>${esc(t('invAmount'))}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
        : `<p class="notice info">${esc(t('invNone'))}</p>`}`);
  }

  function print(n) {
    const i = list[n]; if (!i) return;
    const d = desc(i), L = i.lines || {}, s = issuer || {};
    const ag = ctx.state?.agency || {};
    const w = window.open('', '_blank'); if (!w) return;
    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${esc(i.no)}</title>
      <style>body{font-family:Arial,sans-serif;color:#0E2A47;max-width:720px;margin:24px auto;padding:0 16px;line-height:1.7}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #E5E9F0;text-align:right}th{background:#0B3D91;color:#fff}.m{color:#6B7A8C;font-size:13px}</style></head><body>
      <table><tr><td style="border:0"><b style="font-size:22px;color:#0B3D91">${esc(t('invHead'))}</b><br><span class="m">${esc(s.name || 'TheTouristPlus')}${s.license ? ` · ${esc(s.license)}` : ''}<br>${esc(s.address || '')}</span></td>
      <td style="border:0;text-align:left" class="m">${esc(t('invNo'))}<br><b dir="ltr" style="color:#0E2A47">${esc(i.no)}</b><br>${esc(fmtDate(i.date))}</td></tr></table>
      <p>${esc(t('invTo'))}: <b>${esc(ag.name_ar || ag.name || '')}</b>${L.payment_ref ? `<br>${esc(t('invPayRef'))}: <b dir="ltr">${esc(L.payment_ref)}</b>` : ''}</p>
      <table><tr><th>${esc(t('invDesc'))}</th><th style="text-align:left">${esc(t('invAmount'))}</th></tr>
      <tr><td>${esc(d.main)}<br><span class="m">${esc(d.sub)}</span></td><td style="text-align:left" dir="ltr">${esc(kd(i.amount))}</td></tr>
      <tr><td><b>${esc(t('invTotal'))}</b></td><td style="text-align:left" dir="ltr"><b style="color:#E4572E">${esc(kd(i.amount))}</b></td></tr></table>
      <p class="m">للاستفسار التواصل على: <span dir="ltr">${esc(s.phone || '+965 90966777')}</span>${s.email ? ` أو ${esc(s.email)}` : ''}</p>
      <script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  }

  document.addEventListener('click', (e) => { const b = e.target.closest('[data-inv-print]'); if (b) print(Number(b.dataset.invPrint)); });
  return { viewInvoices };
}
