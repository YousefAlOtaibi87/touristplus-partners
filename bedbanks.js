// Admin only: room-bank (bed bank) wallet balances. Manual now; a later API link writes the same tables with
// source = 'api'. Balance is computed from transactions (view bedbank_wallet_balances). RLS: admin only.
// Nothing here touches payments, payouts or prices.
export function installBedbanks(ctx) {
  const { sb, t, esc, shell, toast, fmtDate, STR } = ctx;
  Object.assign(STR.ar, {
    navBedbanks: 'أرصدة بنوك الغرف', bbTitle: 'أرصدة بنوك الغرف',
    bbSub: 'متابعة الرصيد المودع عند بنوك الغرف اللي تشترط محفظة مسبقة. الرصيد يتحسب من الحركات، والتصحيح يكون بحركة «تعديل».',
    bbCols: ['البنك', 'الحالة', 'وين وصلنا (آخر شي)', 'آخر تعديل', 'الرصيد الحالي', 'إجمالي المودع', 'إجمالي المصروف', 'حد التنبيه', 'المصدر', 'تفعيل', ''],
    bbStatus: 'حالة الطلب', st_pending: 'ما قدّمنا', st_applied: 'قدّمنا ننتظر الرد', st_approved: 'تمت الموافقة', st_rejected: 'مرفوض', st_cancelled: 'ملغاة',
    bbOn: 'مفعّل', bbOff: 'موقوف', bbDoOn: 'فعّل', bbDoOff: 'أوقف', bbActive: 'مفعّل (متابعة داخلية بس، ما يظهر للمسافرين)',
    bbHistory: 'كل التفاصيل (السجل)', bbAppr: 'الاتفاق معتمد', bbNotAppr: 'الاتفاق غير معتمد', bbApprChk: 'الاتفاق معتمد (مطلوب قبل التفعيل)', bbNeedAppr: 'ما تقدر تفعّله قبل اعتماد الاتفاق', bbCurOk: 'العملة مؤكدة من الاتفاق', bbCurTbd: 'العملة غير مؤكدة', bbCurChk: 'العملة مؤكدة من الاتفاق', bbNotesHint: 'كل سطر تحديث بتاريخه؛ آخر سطر يطلع بالجدول كـ «وين وصلنا».',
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
    bbCols: ['Bank', 'Status', 'Latest progress', 'Last edited', 'Balance', 'Deposited', 'Spent', 'Alert below', 'Source', 'On/off', ''],
    bbStatus: 'Application', st_pending: 'Not applied', st_applied: 'Applied, waiting', st_approved: 'Approved', st_rejected: 'Rejected', st_cancelled: 'Cancelled',
    bbOn: 'On', bbOff: 'Off', bbDoOn: 'Turn on', bbDoOff: 'Turn off', bbActive: 'On (internal tracking only, not shown to travelers)',
    bbHistory: 'Full history', bbAppr: 'Agreement approved', bbNotAppr: 'Agreement not approved', bbApprChk: 'Agreement approved (required before turning on)', bbNeedAppr: 'Approve the agreement before turning it on', bbCurOk: 'Currency confirmed by agreement', bbCurTbd: 'Currency not confirmed', bbCurChk: 'Currency confirmed by agreement', bbNotesHint: 'One dated update per line; the last line shows in the table as latest progress.',
    bbNone: 'No banks added yet.', bbLow: 'Below threshold', bbLowBanner: 'Alert: {n} bank(s) below the alert threshold',
    bbAdd: 'Add bank', bbName: 'Bank name', bbCur: 'Currency (3 letters)', bbThr: 'Alert threshold', bbNotes: 'Notes', bbSave: 'Save',
    bbTx: 'Transactions', bbTxCols: ['Date', 'Type', 'Amount', 'Reference', 'Source', 'Notes'], bbTxNone: 'No transactions.',
    bbAddTx: 'Add transaction', bbKind: 'Type', bbAmt: 'Amount', bbAmtHint: 'Adjustment: positive adds, negative subtracts', bbRef: 'Reference', bbDate: 'Date',
    bk_topup: 'Top-up', bk_booking_debit: 'Booking debit', bk_refund: 'Refund', bk_adjustment: 'Adjustment',
    bs_manual: 'Manual', bs_api: 'API', bbEdit: 'Edit details', bbBack: 'Back',
    bbSaved: 'Saved', bbErr: 'Not saved: {e}', bbBad: 'Check the details',
  });
  const KINDS = ['topup', 'booking_debit', 'refund', 'adjustment'];
  const ST = ['pending', 'applied', 'approved', 'rejected', 'cancelled'];
  const TONE = { approved: 'good', rejected: 'bad', cancelled: 'bad', applied: 'accent', pending: '' };
  const lastLine = (n) => String(n || '').split('\n').map((l) => l.trim()).filter(Boolean).pop() || '';
  const amt = (v, cur) => `${Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 })} ${cur || ''}`;
  const field = (id, label, attrs = '') => `<label class="f">${esc(label)}<input id="${id}" ${attrs}></label>`;
  const fail = (e) => toast(t('bbErr').replace('{e}', e?.message || ''));

  async function viewBedbanks(id) {
    if (id) return viewWallet(id);
    const { data, error } = await sb.from('bedbank_wallet_balances').select('*').order('name');
    if (error) return shell('bedbanks', `<div class="top"><h1>${esc(t('bbTitle'))}</h1></div><p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const rows = data || [], low = rows.filter((w) => w.active && w.low);
    const kv = (label, v, cls = '') => `<div style="min-width:110px"><div class="muted" style="font-size:12px">${esc(label)}</div><div class="${cls}" style="font-weight:700" dir="ltr">${v}</div></div>`;
    const body = rows.map((w) => `<article class="card" style="display:flex;flex-direction:column;gap:12px;${w.active ? 'border-inline-start:4px solid var(--good)' : 'border-inline-start:4px solid var(--line)'}">
      <div class="row between" style="gap:10px;flex-wrap:wrap;align-items:center">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <a href="#/bedbanks/${esc(w.id)}" style="font-size:17px;font-weight:800">${esc(w.name)}</a>
          <span class="badge ${TONE[w.status] || ''}">${esc(t('st_' + w.status) || w.status)}</span>
          <span class="badge ${w.agreement_approved ? 'good' : 'bad'}">${w.agreement_approved ? '✓ ' : ''}${esc(t(w.agreement_approved ? 'bbAppr' : 'bbNotAppr'))}</span>
          <span class="badge ${w.active ? 'good' : ''}">${esc(t(w.active ? 'bbOn' : 'bbOff'))}</span>
          <span class="badge ${w.currency_confirmed ? '' : 'accent'}" dir="ltr">${esc(w.currency)}${w.currency_confirmed ? '' : ' ?'}</span>
          ${w.low && w.active ? `<span class="badge bad">${esc(t('bbLow'))}</span>` : ''}
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn ${w.active ? 'ghost' : ''} small" type="button" data-toggle="${esc(w.id)}" data-on="${w.active ? '1' : ''}" ${!w.active && !w.agreement_approved ? `disabled title="${esc(t('bbNeedAppr'))}"` : ''}>${esc(t(w.active ? 'bbDoOff' : 'bbDoOn'))}</button>
          <a class="btn ghost small" href="#/bedbanks/${esc(w.id)}">${esc(t('bbHistory'))}</a>
        </div>
      </div>
      <div style="background:#F8FAFC;border-radius:10px;padding:10px 12px">
        <div class="muted" style="font-size:12px;margin-bottom:4px">${esc(t('bbCols')[2])}${w.updated_at ? ` · ${esc(t('bbCols')[3])}: ${esc(fmtDate(w.updated_at))}` : ''}</div>
        <div style="line-height:1.7;white-space:normal;overflow-wrap:anywhere">${esc(lastLine(w.notes)) || '<span class="muted">—</span>'}</div>
      </div>
      <div style="display:flex;gap:18px;flex-wrap:wrap">
        ${kv(t('bbCols')[4], esc(amt(w.balance, w.currency)), w.low && w.active ? 'bad' : '')}
        ${kv(t('bbCols')[5], esc(amt(w.total_deposited, w.currency)))}
        ${kv(t('bbCols')[6], esc(amt(w.total_spent, w.currency)))}
        ${kv(t('bbCols')[7], esc(amt(w.alert_threshold, w.currency)))}
        ${kv(t('bbCols')[8], esc(t('bs_' + w.source)))}
        ${w.currency_confirmed ? '' : `<div class="muted" style="font-size:12px;align-self:end">${esc(t('bbCurTbd'))}</div>`}
      </div>
    </article>`).join('');
    shell('bedbanks', `<div class="top"><div><h1>${esc(t('bbTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(t('bbSub'))}</p></div></div>
      ${low.length ? `<p class="notice bad" role="alert">⚠️ ${esc(t('bbLowBanner').replace('{n}', low.length))}: ${low.map((w) => esc(w.name)).join('، ')}</p>` : ''}
      <div style="display:flex;flex-direction:column;gap:12px;margin-top:12px">${rows.length ? body : `<div class="card"><p class="muted" style="margin:0">${esc(t('bbNone'))}</p></div>`}</div>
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
    document.querySelectorAll('[data-toggle]').forEach((b) => (b.onclick = async () => {
      b.disabled = true;
      const { error: err } = await sb.from('bedbank_wallets').update({ active: !b.dataset.on }).eq('id', b.dataset.toggle);
      if (err) { b.disabled = false; return fail(err); }
      toast(t('bbSaved')); viewBedbanks();
    }));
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
      <td class="muted" style="font-size:13px;white-space:normal;min-width:200px">${esc(x.notes || '')}</td></tr>`).join('');
    const today = new Date().toISOString().slice(0, 10);
    shell('bedbanks', `<div class="top"><div><h1>${esc(w.name)}</h1><p style="margin:6px 0 0"><span class="badge ${TONE[w.status] || ''}">${esc(t('st_' + w.status) || w.status)}</span> <span class="badge ${w.agreement_approved ? 'good' : 'bad'}">${esc(t(w.agreement_approved ? 'bbAppr' : 'bbNotAppr'))}</span> <span class="badge ${w.active ? 'good' : ''}">${esc(t(w.active ? 'bbOn' : 'bbOff'))}</span> <span class="muted" dir="ltr">${esc(w.currency)}</span> <span class="muted" style="font-size:12px">(${esc(t(w.currency_confirmed ? 'bbCurOk' : 'bbCurTbd'))})</span>${w.updated_at ? ` <span class="muted" style="font-size:13px">· ${esc(fmtDate(w.updated_at))}</span>` : ''}</p></div>
        <a class="btn ghost small" href="#/bedbanks">${esc(t('bbBack'))}</a></div>
      ${w.low && w.active ? `<p class="notice bad" role="alert">⚠️ ${esc(t('bbLow'))}: ${esc(amt(w.balance, w.currency))} &lt; ${esc(amt(w.alert_threshold, w.currency))}</p>` : ''}
      <div class="row" style="gap:12px;flex-wrap:wrap;margin:12px 0">
        ${[['bbCols', 4, w.balance], ['bbCols', 5, w.total_deposited], ['bbCols', 6, w.total_spent]].map(([k, i, v]) => `<div class="card" style="flex:1;min-width:160px"><div class="muted" style="font-size:13px">${esc(t(k)[i])}</div><div style="font-size:22px;font-weight:800" dir="ltr">${esc(amt(v, w.currency))}</div></div>`).join('')}</div>
      ${w.notes ? `<h2 style="margin:18px 0 10px">${esc(t('bbHistory'))}</h2><div class="card" style="white-space:pre-line;line-height:1.8">${esc(w.notes)}</div>` : ''}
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
        <label class="f">${esc(t('bbStatus'))}<select id="bb-est">${ST.map((k) => `<option value="${k}" ${w.status === k ? 'selected' : ''}>${esc(t('st_' + k))}</option>`).join('')}</select></label>
        ${field('bb-ecur', t('bbCur'), `required maxlength="3" value="${esc(w.currency)}" dir="ltr"`)}
        ${field('bb-ethr', t('bbThr'), `type="number" min="0" step="0.001" value="${esc(w.alert_threshold)}" dir="ltr"`)}
        <label class="ad-switch"><input type="checkbox" id="bb-ecurok" ${w.currency_confirmed ? 'checked' : ''}> ${esc(t('bbCurChk'))}</label>
        <label class="ad-switch"><input type="checkbox" id="bb-eappr" ${w.agreement_approved ? 'checked' : ''}> ${esc(t('bbApprChk'))}</label>
        <label class="ad-switch"><input type="checkbox" id="bb-eact" ${w.active ? 'checked' : ''} ${w.agreement_approved ? '' : 'disabled'}> ${esc(t('bbActive'))}</label>
        <label class="f">${esc(t('bbNotes'))}<textarea id="bb-enotes" maxlength="2000" rows="6">${esc(w.notes || '')}</textarea><small class="muted">${esc(t('bbNotesHint'))}</small></label>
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
    document.getElementById('bb-eappr').onchange = (e) => { const a = document.getElementById('bb-eact'); a.disabled = !e.target.checked; if (!e.target.checked) a.checked = false; };
    document.getElementById('bb-edit').onsubmit = async (e) => {
      e.preventDefault();
      const thr = Number(document.getElementById('bb-ethr').value || 0);
      const currency = document.getElementById('bb-ecur').value.trim().toUpperCase();
      const status = document.getElementById('bb-est').value;
      if (!(thr >= 0) || !/^[A-Z]{3}$/.test(currency) || !ST.includes(status)) return toast(t('bbBad'));
      const appr = document.getElementById('bb-eappr').checked;
      const active = appr && document.getElementById('bb-eact').checked;
      const upd = { alert_threshold: thr, currency, status, active, agreement_approved: appr, currency_confirmed: document.getElementById('bb-ecurok').checked, notes: document.getElementById('bb-enotes').value.trim() || null };
      if (appr && !w.agreement_approved) upd.agreement_approved_at = new Date().toISOString();
      if (!appr) upd.agreement_approved_at = null;
      const { error: err } = await sb.from('bedbank_wallets').update(upd).eq('id', id);
      if (err) return fail(err);
      toast(t('bbSaved')); viewWallet(id);
    };
  }
  return { viewBedbanks };
}
