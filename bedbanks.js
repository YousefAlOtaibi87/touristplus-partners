// Admin only: room-bank (bed bank) wallet balances. Manual now; a later API link writes the same tables with
// source = 'api'. Balance is computed from transactions (view bedbank_wallet_balances). RLS: admin only.
// Nothing here touches payments, payouts or prices.
export function installBedbanks(ctx) {
  const { sb, t, esc, shell, toast, fmtDate, STR } = ctx;
  Object.assign(STR.ar, {
    navBedbanks: 'أرصدة بنوك الغرف', bbTitle: 'أرصدة بنوك الغرف',
    bbSub: 'متابعة الرصيد المودع عند بنوك الغرف اللي تشترط محفظة مسبقة. الرصيد يتحسب من الحركات، والتصحيح يكون بحركة «تعديل».',
    bbCols: ['البنك', 'العملة', 'الرصيد الحالي', 'إجمالي المودع', 'إجمالي المصروف', 'حد التنبيه', 'آخر تحديث', 'المصدر', 'ملاحظات', ''],
    bbNone: 'ما في بنوك مضافة للحين.', bbLow: 'الرصيد تحت الحد', bbLowBanner: 'تنبيه: {n} بنك رصيده نزل تحت حد التنبيه',
    bbAdd: 'إضافة بنك', bbName: 'اسم البنك', bbCur: 'العملة (3 حروف)', bbThr: 'حد التنبيه', bbNotes: 'ملاحظات', bbSave: 'حفظ',
    bbTx: 'الحركات', bbTxCols: ['التاريخ', 'النوع', 'المبلغ', 'المرجع', 'المصدر', 'ملاحظات'], bbTxNone: 'ما في حركات.',
    bbAddTx: 'إضافة حركة', bbKind: 'النوع', bbAmt: 'المبلغ', bbAmtHint: 'للتعديل: موجب يزيد الرصيد، سالب ينقصه', bbRef: 'المرجع', bbDate: 'التاريخ',
    bk_topup: 'شحن', bk_booking_debit: 'خصم حجز', bk_refund: 'استرجاع', bk_adjustment: 'تعديل',
    bs_manual: 'يدوي', bs_api: 'API', bbEdit: 'تعديل البيانات', bbBack: 'رجوع',
    bbSaved: 'انحفظ', bbErr: 'ما انحفظ: {e}', bbBad: 'تأكد من البيانات',
  });
  Object.assign(STR.en, {
    navBedbanks: 'Bed bank balances', bbTitle: 'Bed bank balances',
    bbSub: 'Track prepaid wallets held with bed banks that require one. Balance is computed from transactions; corrections use an "Adjustment".',
    bbCols: ['Bank', 'Currency', 'Balance', 'Deposited', 'Spent', 'Alert below', 'Last update', 'Source', 'Notes', ''],
    bbNone: 'No banks added yet.', bbLow: 'Below threshold', bbLowBanner: 'Alert: {n} bank(s) below the alert threshold',
    bbAdd: 'Add bank', bbName: 'Bank name', bbCur: 'Currency (3 letters)', bbThr: 'Alert threshold', bbNotes: 'Notes', bbSave: 'Save',
    bbTx: 'Transactions', bbTxCols: ['Date', 'Type', 'Amount', 'Reference', 'Source', 'Notes'], bbTxNone: 'No transactions.',
    bbAddTx: 'Add transaction', bbKind: 'Type', bbAmt: 'Amount', bbAmtHint: 'Adjustment: positive adds, negative subtracts', bbRef: 'Reference', bbDate: 'Date',
    bk_topup: 'Top-up', bk_booking_debit: 'Booking debit', bk_refund: 'Refund', bk_adjustment: 'Adjustment',
    bs_manual: 'Manual', bs_api: 'API', bbEdit: 'Edit details', bbBack: 'Back',
    bbSaved: 'Saved', bbErr: 'Not saved: {e}', bbBad: 'Check the details',
  });
  const KINDS = ['topup', 'booking_debit', 'refund', 'adjustment'];
  const amt = (v, cur) => `${Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} ${cur || ''}`;
  const field = (id, label, attrs = '') => `<label class="f">${esc(label)}<input id="${id}" ${attrs}></label>`;
  const fail = (e) => toast(t('bbErr').replace('{e}', e?.message || ''));

  async function viewBedbanks(id) {
    if (id) return viewWallet(id);
    const { data, error } = await sb.from('bedbank_wallet_balances').select('*').order('name');
    if (error) return shell('bedbanks', `<div class="top"><h1>${esc(t('bbTitle'))}</h1></div><p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const rows = data || [], low = rows.filter((w) => w.active && w.low);
    const body = rows.map((w) => `<tr>
      <td><a href="#/bedbanks/${esc(w.id)}"><b>${esc(w.name)}</b></a>${w.active ? '' : ' <span class="badge">—</span>'}</td>
      <td dir="ltr">${esc(w.currency)}</td>
      <td dir="ltr"><b class="${w.low ? 'bad' : ''}">${esc(amt(w.balance, w.currency))}</b>${w.low ? ` <span class="badge bad">${esc(t('bbLow'))}</span>` : ''}</td>
      <td dir="ltr">${esc(amt(w.total_deposited, w.currency))}</td><td dir="ltr">${esc(amt(w.total_spent, w.currency))}</td>
      <td dir="ltr">${esc(amt(w.alert_threshold, w.currency))}</td>
      <td>${w.last_update ? esc(fmtDate(w.last_update)) : ''}</td>
      <td><span class="badge">${esc(t('bs_' + w.source))}</span></td>
      <td class="muted" style="font-size:13px;max-width:220px">${esc(w.notes || '')}</td>
      <td><a class="btn ghost small" href="#/bedbanks/${esc(w.id)}">${esc(t('bbTx'))}</a></td></tr>`).join('');
    shell('bedbanks', `<div class="top"><div><h1>${esc(t('bbTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(t('bbSub'))}</p></div></div>
      ${low.length ? `<p class="notice bad" role="alert">⚠️ ${esc(t('bbLowBanner').replace('{n}', low.length))}: ${low.map((w) => esc(w.name)).join('، ')}</p>` : ''}
      <div class="card" style="margin-top:12px">${rows.length ? `<div class="tbl-wrap"><table><thead><tr>${t('bbCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>` : `<p class="muted" style="margin:0">${esc(t('bbNone'))}</p>`}</div>
      <h2 style="margin:18px 0 10px">${esc(t('bbAdd'))}</h2>
      <form id="bb-new" data-keep class="card" style="display:flex;flex-direction:column;gap:12px;max-width:560px" novalidate>
        ${field('bb-name', t('bbName'), 'required maxlength="120"')}
        ${field('bb-cur', t('bbCur'), 'required maxlength="3" value="EUR" dir="ltr"')}
        ${field('bb-thr', t('bbThr'), 'type="number" min="0" step="0.001" value="0" dir="ltr"')}
        <label class="f">${esc(t('bbNotes'))}<textarea id="bb-notes" maxlength="2000" rows="2"></textarea></label>
        <button class="btn" type="submit">${esc(t('bbSave'))}</button></form>`);
    document.getElementById('bb-new').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('bb-name').value.trim();
      const currency = document.getElementById('bb-cur').value.trim().toUpperCase();
      const thr = Number(document.getElementById('bb-thr').value || 0);
      if (!name || !/^[A-Z]{3}$/.test(currency) || !(thr >= 0)) return toast(t('bbBad'));
      const { error: err } = await sb.from('bedbank_wallets').insert({ name, currency, alert_threshold: thr, notes: document.getElementById('bb-notes').value.trim() || null });
      if (err) return fail(err);
      toast(t('bbSaved')); e.target.reset(); viewBedbanks();
    };
  }

  async function viewWallet(id) {
    const [{ data: w, error: e1 }, { data: tx, error: e2 }] = await Promise.all([
      sb.from('bedbank_wallet_balances').select('*').eq('id', id).maybeSingle(),
      sb.from('bedbank_wallet_tx').select('*').eq('wallet_id', id).order('occurred_at', { ascending: false }).limit(500),
    ]);
    if (e1 || e2 || !w) return shell('bedbanks', `<div class="top"><h1>${esc(t('bbTitle'))}</h1></div><p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const rows = (tx || []).map((x) => `<tr><td>${esc(fmtDate(x.occurred_at))}</td><td>${esc(t('bk_' + x.kind))}</td>
      <td dir="ltr" class="${x.signed_amount < 0 ? 'bad' : 'good'}">${esc(amt(x.signed_amount, w.currency))}</td>
      <td dir="ltr">${esc(x.reference || '')}</td><td><span class="badge">${esc(t('bs_' + x.source))}</span></td>
      <td class="muted" style="font-size:13px">${esc(x.notes || '')}</td></tr>`).join('');
    const today = new Date().toISOString().slice(0, 10);
    shell('bedbanks', `<div class="top"><div><h1>${esc(w.name)}</h1><p class="muted" style="margin:4px 0 0" dir="ltr">${esc(w.currency)}</p></div>
        <a class="btn ghost small" href="#/bedbanks">${esc(t('bbBack'))}</a></div>
      ${w.low && w.active ? `<p class="notice bad" role="alert">⚠️ ${esc(t('bbLow'))}: ${esc(amt(w.balance, w.currency))} &lt; ${esc(amt(w.alert_threshold, w.currency))}</p>` : ''}
      <div class="row" style="gap:12px;flex-wrap:wrap;margin:12px 0">
        ${[['bbCols', 2, w.balance], ['bbCols', 3, w.total_deposited], ['bbCols', 4, w.total_spent]].map(([k, i, v]) => `<div class="card" style="flex:1;min-width:160px"><div class="muted" style="font-size:13px">${esc(t(k)[i])}</div><div style="font-size:22px;font-weight:800" dir="ltr">${esc(amt(v, w.currency))}</div></div>`).join('')}</div>
      <h2 style="margin:18px 0 10px">${esc(t('bbAddTx'))}</h2>
      <form id="bb-tx" data-keep class="card" style="display:flex;flex-direction:column;gap:12px;max-width:560px" novalidate>
        <label class="f">${esc(t('bbKind'))}<select id="bb-kind">${KINDS.map((k) => `<option value="${k}">${esc(t('bk_' + k))}</option>`).join('')}</select></label>
        ${field('bb-amt', t('bbAmt'), 'type="number" step="0.001" required dir="ltr"')}<p class="muted" style="margin:-6px 0 0;font-size:12px">${esc(t('bbAmtHint'))}</p>
        ${field('bb-date', t('bbDate'), `type="date" value="${today}" dir="ltr"`)}
        ${field('bb-ref', t('bbRef'), 'maxlength="200" dir="ltr"')}
        <label class="f">${esc(t('bbNotes'))}<textarea id="bb-txnotes" maxlength="1000" rows="2"></textarea></label>
        <button class="btn" type="submit">${esc(t('bbSave'))}</button></form>
      <h2 style="margin:18px 0 10px">${esc(t('bbTx'))}</h2>
      <div class="card">${rows ? `<div class="tbl-wrap"><table><thead><tr>${t('bbTxCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="muted" style="margin:0">${esc(t('bbTxNone'))}</p>`}</div>
      <h2 style="margin:18px 0 10px">${esc(t('bbEdit'))}</h2>
      <form id="bb-edit" data-keep class="card" style="display:flex;flex-direction:column;gap:12px;max-width:560px" novalidate>
        ${field('bb-ethr', t('bbThr'), `type="number" min="0" step="0.001" value="${esc(w.alert_threshold)}" dir="ltr"`)}
        <label class="f">${esc(t('bbNotes'))}<textarea id="bb-enotes" maxlength="2000" rows="2">${esc(w.notes || '')}</textarea></label>
        <button class="btn ghost" type="submit">${esc(t('bbSave'))}</button></form>`);
    document.getElementById('bb-tx').onsubmit = async (e) => {
      e.preventDefault();
      const kind = document.getElementById('bb-kind').value;
      const amount = Number(document.getElementById('bb-amt').value);
      const d = document.getElementById('bb-date').value;
      if (!KINDS.includes(kind) || !Number.isFinite(amount) || amount === 0 || (kind !== 'adjustment' && amount < 0)) return toast(t('bbBad'));
      const { error: err } = await sb.from('bedbank_wallet_tx').insert({
        wallet_id: id, kind, amount, occurred_at: d ? new Date(d + 'T12:00:00').toISOString() : undefined,
        reference: document.getElementById('bb-ref').value.trim() || null, notes: document.getElementById('bb-txnotes').value.trim() || null,
      });
      if (err) return fail(err);
      toast(t('bbSaved')); viewWallet(id);
    };
    document.getElementById('bb-edit').onsubmit = async (e) => {
      e.preventDefault();
      const thr = Number(document.getElementById('bb-ethr').value || 0);
      if (!(thr >= 0)) return toast(t('bbBad'));
      const { error: err } = await sb.from('bedbank_wallets').update({ alert_threshold: thr, notes: document.getElementById('bb-enotes').value.trim() || null }).eq('id', id);
      if (err) return fail(err);
      toast(t('bbSaved')); viewWallet(id);
    };
  }
  return { viewBedbanks };
}
