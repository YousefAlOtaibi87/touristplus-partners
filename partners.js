// Admin: «خدمات الشريك». Two parts: bookings paid in the app (tours) with confirm / decline / cancel,
// and each partner's services: price and on/off. Hotels are a separate service and are not shown here. The database functions and the `partner-orders` Edge Function check the admin role themselves.
export function installPartners(ctx) {
  const { sb, state, t, esc, fmtDate, shell, toast, STR } = ctx;
  Object.assign(STR.ar, {
    navPartnerSvc: 'خدمات الشريك', psTitle: 'خدمات الشريك', psOrders: 'حجوزات مدفوعة من التطبيق', psNone: 'ما في حجوزات بعد.', psOrdersOff: 'الحجوزات تطلع هنا بعد تطبيق ملف قاعدة البيانات.',
    psPick: 'اختر الشريك', psOn: 'مفعّل', psNoItems: 'ما في خدمات مسجلة لهذا الشريك.', psErr: 'ما قدرنا نحمّل البيانات. حدّث الصفحة.', psSave: 'حفظ', psSaved: 'تم الحفظ', psBad: 'اكتب سعر أكبر من صفر.', psFail: 'ما تم الطلب، جرّب مرة ثانية.',
    psHint: 'السعر هنا بعملة الشريك، والتطبيق يحوّله للدينار. إيقاف خدمة يخفيها عن المسافر على طول. تشغيل الشريك نفسه من «الخدمات الإضافية».', psOff: 'الشريك مقفول، فخدماته ما تطلع للمسافر.',
    psNet: 'السعر علينا', psPublic: 'السعر المعلن', psComm: 'عمولتنا %', psKwd: 'للمسافر', psMargin: 'ربحنا التقريبي',
    psCols: ['الطلب', 'الحجز', 'المسافر', 'السعر', 'التكلفة', 'الحالة', ''], psTest: 'تجربة', psPeople: '{g} أشخاص',
    po_pending_payment: 'بانتظار الدفع', po_awaiting_supplier: 'قيد التأكيد', po_confirmed: 'مؤكد', po_declined: 'اعتذار — المبلغ ما رجع', po_cancelled: 'ملغي — المبلغ ما رجع', po_refunded: 'تم الاسترجاع',
    psConfirm: 'تأكيد', psDecline: 'اعتذار', psCancel: 'إلغاء', psRef: 'رقم التأكيد',
    psAskRef: 'اكتب رقم التأكيد من الشريك. بعدها توصل للمسافر فاتورة وإيميل تأكيد.', psAskDecline: 'سبب الاعتذار. انتبه: بيرجع المبلغ كامل للمسافر على طول: {n}',
    psAskAmount: 'كم يرجع للمسافر بالدينار؟ دفع {n}. شروط الحجز: {c}', psAskReason: 'سبب الإلغاء. انتبه: بيرجع {n} للمسافر على طول، وبلّغ الشريك بنفسك.',
    psBadAmount: 'المبلغ لازم يكون أكبر من صفر وما يزيد عن اللي دفعه المسافر.', psRefundFail: 'انسجل، بس المبلغ ما رجع. رجّعه يدوي من MyFatoorah.', psStale: 'حالة الطلب تغيّرت. حدّث الصفحة.', psDone: 'تم',
    ps_arrival: 'وصول', ps_departure: 'مغادرة', ps_roundtrip: 'ذهاب وعودة', ps_sedan: 'سيدان', ps_van: 'فان', ps_two_vans: 'فانين', psPax: 'لين {n} ركاب',
  });
  Object.assign(STR.en, {
    navPartnerSvc: 'Partner services', psTitle: 'Partner services', psOrders: 'Bookings paid in the app', psNone: 'No bookings yet.', psOrdersOff: 'Bookings appear here once the database file is applied.',
    psPick: 'Choose a partner', psOn: 'On', psNoItems: 'No services are recorded for this partner.', psErr: 'Could not load the data. Refresh the page.', psSave: 'Save', psSaved: 'Saved', psBad: 'Enter a price above zero.', psFail: 'The request failed. Try again.',
    psHint: 'Prices are in the partner’s currency; the app converts them to KWD. Switching a service off hides it from travelers right away. The partner itself is switched on under “Add-on services”.', psOff: 'This partner is off, so its services are hidden from travelers.',
    psNet: 'Our cost', psPublic: 'Public price', psComm: 'Commission %', psKwd: 'Traveler pays', psMargin: 'Estimated profit',
    psCols: ['Order', 'Booking', 'Traveler', 'Price', 'Cost', 'Status', ''], psTest: 'Test', psPeople: '{g} people',
    po_pending_payment: 'Awaiting payment', po_awaiting_supplier: 'Being confirmed', po_confirmed: 'Confirmed', po_declined: 'Declined — not refunded', po_cancelled: 'Cancelled — not refunded', po_refunded: 'Refunded',
    psConfirm: 'Confirm', psDecline: 'Decline', psCancel: 'Cancel', psRef: 'Confirmation no.',
    psAskRef: 'Enter the partner’s confirmation number. The traveler then gets an invoice and a confirmation e-mail.', psAskDecline: 'Reason for declining. Note: the traveler is refunded in full right away: {n}',
    psAskAmount: 'How much goes back to the traveler, in KWD? They paid {n}. Booking terms: {c}', psAskReason: 'Reason for cancelling. Note: {n} goes back to the traveler right away. Tell the partner yourself.',
    psBadAmount: 'The amount must be above zero and no more than the traveler paid.', psRefundFail: 'Recorded, but the refund failed. Refund it manually in MyFatoorah.', psStale: 'The order status has changed. Refresh the page.', psDone: 'Done',
    ps_arrival: 'Arrival', ps_departure: 'Departure', ps_roundtrip: 'Round trip', ps_sedan: 'Sedan', ps_van: 'Van', ps_two_vans: 'Two vans', psPax: 'up to {n} pax',
  });
  const ar = () => state.lang === 'ar';
  const kwd = (n) => `${Number(n).toFixed(3)} ${ar() ? 'د.ك' : 'KWD'}`;
  const TONE = { awaiting_supplier: 'accent', confirmed: 'good', declined: 'bad', cancelled: 'bad' };
  let picked = '';

  const orderRow = (o) => {
    const btn = (act, label, kind = 'ghost') => `<button class="btn ${kind} small" type="button" data-po="${act}" data-id="${esc(o.id)}">${esc(t(label))}</button>`;
    return `<tr><td style="white-space:nowrap"><b dir="ltr">${esc(o.ref)}</b>${o.is_test ? ` <span class="badge">${esc(t('psTest'))}</span>` : ''}<div class="muted" style="font-size:12px">${esc(fmtDate(o.created_at))}</div></td>
      <td><b>${esc(ar() ? o.title_ar : o.title_en)}</b><div class="muted" style="font-size:12px">${esc(o.company)} · <span dir="ltr">${esc(o.start_date)}</span></div><div class="muted" style="font-size:12px">${esc(t('psPeople', { g: o.guests }))}</div></td>
      <td>${esc(o.lead_name)}<div class="muted" style="font-size:12px" dir="ltr">${esc(o.lead_phone)}</div>${o.notes ? `<div class="muted" style="font-size:12px;max-width:220px">${esc(o.notes)}</div>` : ''}</td>
      <td style="white-space:nowrap"><b>${esc(kwd(o.paid_kwd ?? o.price_kwd))}</b></td><td style="white-space:nowrap">${esc(kwd(o.cost_kwd))}</td>
      <td><span class="badge ${TONE[o.status] || ''}">${esc(t('po_' + o.status))}</span>${o.supplier_ref ? `<div class="muted" style="font-size:12px">${esc(t('psRef'))}: <span dir="ltr">${esc(o.supplier_ref)}</span></div>` : ''}${o.refund_kwd ? `<div class="muted" style="font-size:12px">${esc(kwd(o.refund_kwd))}</div>` : ''}${o.decline_reason ? `<div class="muted" style="font-size:12px;max-width:200px">${esc(o.decline_reason)}</div>` : ''}</td>
      <td><div class="row" style="gap:6px;flex-wrap:wrap">${o.status === 'awaiting_supplier' ? btn('confirm', 'psConfirm', '') + btn('decline', 'psDecline') : o.status === 'confirmed' ? btn('refund', 'psCancel') : ''}</div></td></tr>`;
  };
  // One price: its own small form, so a mistake in one never touches another.
  const priceForm = (kind, id, label, price, commission, extra = '') => `<form class="row ps-price" data-kind="${kind}" data-id="${esc(id)}" style="gap:8px;align-items:flex-end;flex-wrap:wrap;margin:6px 0">
      <span style="flex:1;min-width:180px">${label}${extra ? `<div class="muted" style="font-size:12px">${extra}</div>` : ''}</span>
      <label class="f" style="margin:0">${esc(t(kind === 'chauffeur_price' ? 'psNet' : 'psPublic'))}<input name="price" type="number" min="0.01" step="0.01" dir="ltr" style="width:110px" value="${esc(price)}" required></label>
      ${commission == null ? '' : `<label class="f" style="margin:0">${esc(t('psComm'))}<input name="commission" type="number" min="0" max="100" step="0.1" dir="ltr" style="width:80px" value="${esc(commission)}" required></label>`}
      <button class="btn small ghost" type="submit">${esc(t('psSave'))}</button></form>`;
  const card = (kind, ref, title, active, body) => `<section class="card" style="margin:0 0 12px"><div class="row between" style="gap:8px;flex-wrap:wrap"><b style="font-size:16px">${esc(title)}</b>
      <label class="ad-switch"><input type="checkbox" data-item="${kind}" data-ref="${esc(ref)}" ${active ? 'checked' : ''}> ${esc(t('psOn'))}</label></div>${body}</section>`;

  function itemsHtml(d) {
    const ch = (d.chauffeur || []).map((p) => card('chauffeur', p.code, p.title, p.active, `<details><summary>${esc(t('psNet'))} (${(p.prices || []).length})</summary>${(p.prices || []).map((x) => priceForm('chauffeur_price', x.id, esc([x.variant, x.vehicle && t('ps_' + x.vehicle), x.direction && t('ps_' + x.direction), t('psPax', { n: x.pax })].filter(Boolean).join(' · ')), x.net, null)).join('')}</details>`));
    const tr = (d.tours || []).map((x) => card('tour', x.id, x.title, x.active, priceForm('tour', x.id, `${esc(t('psKwd'))}: <b>${esc(kwd(x.price_kwd))}</b>`, x.public_price, null, `${esc(t('psMargin'))}: ${esc(kwd(x.margin_kwd_est))}`)));
    return [...ch, ...tr].join('') || `<p class="muted">${esc(t('psNoItems'))}</p>`;
  }

  async function loadItems(partner) {
    const box = document.getElementById('ps-items'); if (!box) return;
    box.innerHTML = '…';
    const { data, error } = await sb.rpc('admin_partner_items', { p_provider: partner.id });
    if (picked !== partner.id || !document.body.contains(box)) return; // another partner was picked meanwhile
    box.innerHTML = error ? `<p class="notice bad">${esc(t('psErr'))}</p>` : `${partner.active ? '' : `<p class="notice">${esc(t('psOff'))}</p>`}${itemsHtml(data || {})}`;
    box.querySelectorAll('[data-item]').forEach((c) => (c.onchange = async () => {
      c.disabled = true;
      const { data: ok, error: e } = await sb.rpc('admin_set_item_active', { p_kind: c.dataset.item, p_ref: c.dataset.ref, p_active: c.checked });
      c.disabled = false;
      if (e || !ok) { c.checked = !c.checked; return toast(t('psFail')); }
      toast(t('psSaved'));
    }));
    box.querySelectorAll('.ps-price').forEach((f) => (f.onsubmit = async (ev) => {
      ev.preventDefault();
      const fd = new FormData(f), price = Number(fd.get('price')), com = fd.get('commission');
      if (!(price > 0) || (com !== null && !(Number(com) >= 0 && Number(com) <= 100))) return toast(t('psBad'));
      const b = f.querySelector('button'); b.disabled = true;
      const { data: ok, error: e } = await sb.rpc('admin_set_price', { p_kind: f.dataset.kind, p_id: Number(f.dataset.id), p_price: price, p_commission_pct: com === null ? null : Number(com) });
      b.disabled = false;
      toast(t(e || !ok ? 'psFail' : 'psSaved'));
      if (!e && ok && f.dataset.kind === 'tour') loadItems(partner); // the KWD price changed with it
    }));
  }

  async function viewPartners() {
    const [ord, prov] = await Promise.all([sb.rpc('admin_partner_orders'), sb.rpc('admin_addon_providers')]);
    const orders = ord.data || [];
    const list = (prov.data || []).filter((p) => ['transfer', 'activities'].includes(p.service) && !['rejected', 'cancelled'].includes(p.status)).sort((a, b) => Number(b.active) - Number(a.active));
    if (!list.some((p) => p.id === picked)) picked = '';
    shell('partner-services', `<div class="top"><div><h1>${esc(t('psTitle'))}</h1><p class="muted" style="margin:4px 0 0;max-width:75ch">${esc(t('psHint'))}</p></div></div>
      <h2 style="font-size:18px">${esc(t('psOrders'))}</h2>
      ${ord.error ? `<p class="muted">${esc(t(/could not find|does not exist/i.test(ord.error.message || '') ? 'psOrdersOff' : 'psErr'))}</p>` : orders.length ? `<div class="tbl-wrap"><table><thead><tr>${t('psCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${orders.map(orderRow).join('')}</tbody></table></div>` : `<p class="muted">${esc(t('psNone'))}</p>`}
      <h2 style="font-size:18px;margin-top:24px">${esc(t('psPick'))}</h2>
      ${prov.error ? `<p class="notice bad">${esc(t('psErr'))}</p>` : `<select id="ps-pick" style="max-width:420px"><option value="">—</option>${list.map((p) => `<option value="${esc(p.id)}" ${p.id === picked ? 'selected' : ''}>${p.active ? '● ' : ''}${esc(p.name)}</option>`).join('')}</select>`}
      <div id="ps-items" style="margin-top:14px"></div>`);
    const sel = document.getElementById('ps-pick');
    const show = () => { const p = list.find((x) => x.id === picked); if (p) loadItems(p); else document.getElementById('ps-items').innerHTML = ''; };
    if (sel) { sel.onchange = () => { picked = sel.value; show(); }; show(); }
    const all = [...document.querySelectorAll('[data-po]')];
    all.forEach((b) => (b.onclick = async () => {
      const o = orders.find((x) => x.id === b.dataset.id), action = b.dataset.po, paid = Number(o.paid_kwd ?? o.price_kwd), body = { action, order_id: o.id };
      if (action === 'confirm') { const v = prompt(t('psAskRef')); if (!v?.trim()) return; body.supplier_ref = v.trim(); }
      else {
        if (action === 'refund') {
          const a = prompt(t('psAskAmount', { n: kwd(paid), c: (ar() ? o.cancel_terms_ar : o.cancel_terms_en) || '—' })); if (a === null) return; // no default: the owner decides by the terms
          body.amount = Number(a); if (!(body.amount > 0 && body.amount <= paid)) return toast(t('psBadAmount'));
        }
        const v = prompt(t(action === 'refund' ? 'psAskReason' : 'psAskDecline', { n: kwd(body.amount ?? paid) })); if (!v?.trim()) return; body.reason = v.trim();
      }
      all.forEach((x) => (x.disabled = true)); // one action at a time: a second click could repeat a refund
      const { data: r, error: e } = await sb.functions.invoke('partner-orders', { body });
      let code = r?.error; if (e) { try { code = (await e.context.json()).error || code; } catch {} }
      toast(t(r?.refunded === false ? 'psRefundFail' : code === 'bad_status' ? 'psStale' : e || code ? 'psFail' : 'psDone'));
      viewPartners();
    }));
  }
  return { viewPartners };
}
