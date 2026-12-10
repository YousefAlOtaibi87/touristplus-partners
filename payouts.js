// Admin: agency payouts through MyFatoorah (KWD). Each paid booking shows the commission taken under the
// partner agreement and the agency share. The share is held until the agency issues the booking, then the
// mf-payouts function pushes it to the agency's MyFatoorah supplier account (weekly bank deposit on Sunday).
export function installPayouts(ctx) {
  const { sb, t, esc, shell, toast, fmtDate, money, STR } = ctx;
  Object.assign(STR.ar, {
    navPayouts: 'التحويلات للمكاتب', poTitle: 'التحويلات للمكاتب',
    poSub: 'المبلغ كامل ينزل في حساب الشركة عند ماي فاتورة. حصة المكتب تبقى محجوزة لين يرفق تأكيد الحجز، بعدها تتحول تلقائياً لحسابه في ماي فاتورة، وماي فاتورة تودعها في بنكه يوم الأحد.',
    poHeld: 'محجوز للمكاتب', poSent: 'محوّل للمكاتب', poComm: 'إجمالي عمولتك',
    poBookings: 'الحجوزات المدفوعة', poAgencies: 'حسابات المكاتب في ماي فاتورة',
    poCols: ['رقم الحجز', 'المكتب', 'المبلغ', 'النسبة', 'عمولتك', 'حصة المكتب', 'تاريخ الدفع', 'الحالة'],
    poKyc: 'ملف MyFatoorah', poTriDoc: 'تحميل العقد للتوقيع', poTriOk: 'وقّع عقد الأطراف الثلاثة', poTriNo: 'لم يوقّع عقد الأطراف الثلاثة', poAgCols: ['المكتب', 'بيانات البنك', 'حساب ماي فاتورة', ''],
    ps_waiting_issue: 'بانتظار إصدار الحجز', ps_held: 'جاهز للتحويل', ps_sending: 'جاري التحويل', ps_sent: 'تم التحويل',
    ps_failed: 'فشل — يعاد تلقائياً', ps_na: 'لا يوجد تحويل',
    poNone: 'ما في حجوزات مدفوعة للحين.', poBankOk: 'موجودة', poBankMissing: 'ناقصة',
    poNoAcc: 'ما انفتح للحين', poCreate: 'افتح الحساب الحين', poRetry: 'نفّذ التحويلات الحين',
    poDone: 'تم', poErr: 'ما نجحت العملية: {e}',
  });
  Object.assign(STR.en, {
    navPayouts: 'Agency payouts', poTitle: 'Agency payouts',
    poSub: 'The full amount settles to the company MyFatoorah account. The agency share is held until the agency issues the booking, then it moves automatically to the agency MyFatoorah account, deposited to its bank every Sunday.',
    poHeld: 'Held for agencies', poSent: 'Paid to agencies', poComm: 'Your total commission',
    poBookings: 'Paid bookings', poAgencies: 'Agency MyFatoorah accounts',
    poCols: ['Booking', 'Agency', 'Amount', 'Rate', 'Commission', 'Agency share', 'Paid on', 'Status'],
    poKyc: 'MyFatoorah file', poTriDoc: 'Download to sign', poTriOk: 'Signed the tripartite agreement', poTriNo: 'Tripartite agreement not signed', poAgCols: ['Agency', 'Bank details', 'MyFatoorah account', ''],
    ps_waiting_issue: 'Waiting for issuance', ps_held: 'Ready to pay', ps_sending: 'Paying', ps_sent: 'Paid',
    ps_failed: 'Failed — retrying', ps_na: 'No payout',
    poNone: 'No paid bookings yet.', poBankOk: 'Complete', poBankMissing: 'Missing',
    poNoAcc: 'Not opened yet', poCreate: 'Open account now', poRetry: 'Run payouts now',
    poDone: 'Done', poErr: 'Failed: {e}',
  });
  const cls = { sent: 'good', failed: 'bad', waiting_issue: '', held: 'accent', sending: 'accent', na: '' };
  const kd = (v) => money(Number(v || 0));

  async function viewPayouts() {
    const { data, error } = await sb.rpc('admin_payouts');
    if (error || !data) return shell('payouts', `<div class="top"><h1>${esc(t('poTitle'))}</h1></div><p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const pays = data.payments || [], ags = data.agencies || [], tot = data.totals || {};
    const tile = (label, v, c = '') => `<div class="card" style="flex:1;min-width:160px"><div class="muted" style="font-size:13px">${esc(label)}</div><div class="${c}" style="font-size:22px;font-weight:800" dir="ltr">${esc(kd(v))}</div></div>`;
    const payRows = pays.map((p) => `<tr>
      <td dir="ltr">${esc(p.ref || '—')}</td><td>${esc(p.agency || '')}</td><td dir="ltr">${esc(kd(p.amount))}</td>
      <td dir="ltr">${p.rate != null ? esc(Number(p.rate)) + '%' : '—'}</td><td dir="ltr">${esc(kd(p.commission))}</td><td dir="ltr"><b>${esc(kd(p.share))}</b></td>
      <td>${esc(p.paid_at ? fmtDate(p.paid_at) : '')}</td>
      <td><span class="badge ${cls[p.payout_status] || ''}">${esc(t('ps_' + p.payout_status) || p.payout_status)}</span>
        ${p.payout_status === 'sent' && p.payout_at ? `<div class="muted" style="font-size:12px">${esc(fmtDate(p.payout_at))}</div>` : ''}
        ${p.payout_error ? `<div class="muted" style="font-size:12px" dir="ltr">${esc(p.payout_error)}</div>` : ''}</td></tr>`).join('');
    const agRows = ags.map((a) => `<tr><td>${esc(a.name || '')}</td>
      <td><span class="badge ${a.has_bank ? 'good' : 'bad'}">${esc(t(a.has_bank ? 'poBankOk' : 'poBankMissing'))}</span>
        <div style="margin-top:4px">${a.tri_signed_at ? `<span class="badge good">${esc(t('poTriOk'))}</span> <span class="muted" style="font-size:12px">${esc(a.tri_signer || '')} · ${esc(fmtDate(a.tri_signed_at))}</span> <button class="btn ghost small" type="button" data-tri-doc="${esc(a.id)}">📄 ${esc(t('poTriDoc'))}</button> <a class="btn ghost small" href="#/mfkyc/${esc(a.id)}">🗂 ${esc(t('poKyc'))}</a>` : `<span class="badge bad">${esc(t('poTriNo'))}</span> <a class="btn ghost small" href="#/mfkyc/${esc(a.id)}">🗂 ${esc(t('poKyc'))}</a>`}</div></td>
      <td>${a.code ? `<span class="badge good" dir="ltr">#${esc(a.code)}</span>` : `<span class="muted">${esc(t('poNoAcc'))}</span>`}
        ${a.mf_error ? `<div class="muted" style="font-size:12px" dir="ltr">${esc(a.mf_error)}</div>` : ''}</td>
      <td>${!a.code && a.has_bank && a.tri_signed_at && a.status === 'active' ? `<button class="btn ghost small" type="button" data-create="${esc(a.id)}">${esc(t('poCreate'))}</button>` : ''}</td></tr>`).join('');
    shell('payouts', `<div class="top"><div><h1>${esc(t('poTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(t('poSub'))}</p></div>
        <button class="btn ghost small" type="button" id="po-run">${esc(t('poRetry'))}</button></div>
      <div class="row" style="gap:12px;flex-wrap:wrap;margin:12px 0">${tile(t('poHeld'), tot.held)}${tile(t('poSent'), tot.sent, 'good')}${tile(t('poComm'), tot.commission)}</div>
      <h2 style="margin:18px 0 10px">${esc(t('poBookings'))}</h2>
      <div class="card">${pays.length ? `<div class="tbl-wrap"><table><thead><tr>${t('poCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${payRows}</tbody></table></div>` : `<p class="muted" style="margin:0">${esc(t('poNone'))}</p>`}</div>
      <h2 style="margin:18px 0 10px">${esc(t('poAgencies'))}</h2>
      <div class="card"><div class="tbl-wrap"><table><thead><tr>${t('poAgCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${agRows}</tbody></table></div></div>`);

    const call = async (btn, body) => {
      btn.disabled = true;
      const { data: r, error: e } = await sb.functions.invoke('mf-payouts', { body });
      if (e || !r?.ok) toast(t('poErr').replace('{e}', r?.error || e?.message || '')); else toast(t('poDone'));
      viewPayouts();
    };
    document.getElementById('po-run').onclick = (e) => call(e.currentTarget, {});
    document.querySelectorAll('[data-create]').forEach((b) => (b.onclick = () => call(b, { agency_id: b.dataset.create })));
  }
  return { viewPayouts };
}
