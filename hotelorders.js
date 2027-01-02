// Admin: direct hotel bookings (hotel_orders, Jan 1 2027). Lists the orders and runs the admin actions of the `hotel-orders`
// service: confirm (with the hotel's confirmation number), decline (full refund) and cancel + refund by the booking's terms.
// The service re-checks the admin role; each refund goes through it once.
export function installHotelOrders(ctx) {
  const { sb, state, t, esc, fmtDate, shell, toast, STR } = ctx;
  Object.assign(STR.ar, {
    navHotelOrders: 'حجوزات الفنادق', hoTitle: 'حجوزات الفنادق المباشرة',
    hoSub: 'بعد ما يدفع المسافر احجز عند الفندق بالإيميل. إذا أكّد اضغط «تأكيد» واكتب رقم التأكيد، وإذا ما توفرت الغرفة اضغط «اعتذار» ويرجع المبلغ كامل للمسافر.',
    hoNone: 'ما في حجوزات بعد.', hoErr: 'ما قدرنا نحمّل الحجوزات. حدّث الصفحة.', hoTest: 'تجربة',
    hoCols: ['الحجز', 'الفندق والغرفة', 'المسافر', 'السعر', 'للفندق', 'الربح', 'الحالة', ''],
    hs_pending_payment: 'بانتظار الدفع', hs_awaiting_supplier: 'بانتظار تأكيد الفندق', hs_confirmed: 'مؤكد', hs_declined: 'اعتذار — المبلغ ما رجع', hs_cancelled: 'ملغي — المبلغ ما رجع', hs_refunded: 'تم الاسترجاع',
    hoConfirm: 'تأكيد', hoDecline: 'اعتذار', hoRefund: 'إلغاء واسترجاع', hoRefNo: 'رقم التأكيد', hoCancelAsked: 'المسافر طلب الإلغاء',
    hoAskRef: 'اكتب رقم التأكيد من الفندق. بعدها توصل للمسافر فاتورة وإيميل إن الحجز مؤكد.',
    hoAskReason: 'سبب الاعتذار (يوصل للمسافر). انتبه: بيرجع المبلغ كامل للمسافر على طول: {n}',
    hoAskRefund: 'سبب الإلغاء. الحجز مؤكد: ألغِه عند الفندق بنفسك.', hoAskAmount: 'المبلغ اللي يرجع للمسافر حسب شروط الإلغاء (الحد الأعلى {n}):',
    hoNeedRef: 'رقم التأكيد مطلوب.', hoNeedReason: 'السبب مطلوب.', hoBadAmount: 'اكتب مبلغ أكبر من صفر وما يزيد عن المدفوع.',
    hoDone: 'تم', hoRefunded: 'رجع المبلغ للمسافر: {n}', hoRefundFail: 'انسجل بس المبلغ ما رجع. رجّعه يدوي من MyFatoorah.', hoBad: 'حالة الحجز تغيّرت. حدّث الصفحة.', hoFail: 'ما تم الطلب، جرّب مرة ثانية.',
    hoNights: '{n} ليالي · {r} غرف · {g} أشخاص', hoBoard_half_board: 'نصف إقامة', hoBoard_full_board: 'إقامة كاملة',
    bkTitle: 'حجوزات بنوك الغرف', bkSub: 'للإدارة بس: اسم البنك والصافي وأسعار البنوك الثانية ما تطلع للمسافر. الربح = سعر المسافر − الصافي بالدينار (قبل رسوم الدفع).',
    bkCols: ['الحجز', 'الفندق', 'البنك', 'رقم الحجز عند البنك', 'الصافي', 'سعر المسافر', 'الربح', 'أسعار البنوك الثانية وقت الحجز', 'التأكيد عند البنك', 'الحالة'],
    bkNone: 'ما في حجوزات من بنوك الغرف بعد.', bkErr: 'ما قدرنا نحمّل حجوزات البنوك. حدّث الصفحة.', bkOnlyOne: 'ما في بنك ثاني', bkNights: '{n} ليالي',
    bs_pending_payment: 'بانتظار الدفع', bs_paid: 'مدفوع', bs_booking: 'جاري الحجز عند البنك', bs_confirmed: 'مؤكد', bs_book_failed: 'فشل الحجز',
    bs_cancel_requested: 'طلب إلغاء', bs_cancelled: 'ملغي', bs_refunded: 'تم الاسترجاع', bs_expired: 'انتهت المهلة',
    bcInstant: 'تأكيد فوري', bcWaiting: 'بانتظار رد البنك', bcNot: 'ما تأكد فوراً — يرجع المبلغ كامل للمسافر',
    bcCancelled: 'انلغى عند البنك', bcCancelFail: 'ما انلغى عند البنك — ألغِه بنفسك', bcRejected: 'البنك رفض الحجز',
  });
  Object.assign(STR.en, {
    navHotelOrders: 'Hotel bookings', hoTitle: 'Direct hotel bookings',
    hoSub: 'Once the traveler pays, book with the hotel by e-mail. When it confirms press Confirm with its confirmation number; if the room is not available press Decline to refund the traveler in full.',
    hoNone: 'No bookings yet.', hoErr: 'Could not load the bookings. Refresh the page.', hoTest: 'Test',
    hoCols: ['Booking', 'Hotel and room', 'Traveler', 'Price', 'Hotel', 'Profit', 'Status', ''],
    hs_pending_payment: 'Awaiting payment', hs_awaiting_supplier: 'Awaiting the hotel', hs_confirmed: 'Confirmed', hs_declined: 'Declined — not refunded', hs_cancelled: 'Cancelled — not refunded', hs_refunded: 'Refunded',
    hoConfirm: 'Confirm', hoDecline: 'Decline', hoRefund: 'Cancel and refund', hoRefNo: 'Confirmation no.', hoCancelAsked: 'Traveler asked to cancel',
    hoAskRef: 'Enter the hotel confirmation number. The traveler then gets an invoice and a confirmation e-mail.',
    hoAskReason: 'Reason for declining (sent to the traveler). Note: the traveler is refunded in full right away: {n}',
    hoAskRefund: 'Reason for cancelling. The booking is confirmed: cancel it with the hotel yourself.', hoAskAmount: 'Amount refunded to the traveler under the cancellation terms (at most {n}):',
    hoNeedRef: 'The confirmation number is required.', hoNeedReason: 'A reason is required.', hoBadAmount: 'Enter an amount above zero and no more than what was paid.',
    hoDone: 'Done', hoRefunded: 'Refunded to the traveler: {n}', hoRefundFail: 'Recorded, but the refund failed. Refund it manually in MyFatoorah.', hoBad: 'The booking status has changed. Refresh the page.', hoFail: 'The request failed. Try again.',
    hoNights: '{n} nights · {r} rooms · {g} guests', hoBoard_half_board: 'Half board', hoBoard_full_board: 'Full board',
    bkTitle: 'Bed-bank bookings', bkSub: 'Admin only: the bank name, net price and other banks\' prices are never shown to travelers. Profit = traveler price − net in KWD (before payment fees).',
    bkCols: ['Booking', 'Hotel', 'Bank', 'Bank booking no.', 'Net', 'Traveler price', 'Profit', 'Other banks at booking time', 'Bank confirmation', 'Status'],
    bcInstant: 'Instant confirmation', bcWaiting: 'Waiting for the bank', bcNot: 'Not confirmed instantly — refund the traveler in full',
    bcCancelled: 'Cancelled at the bank', bcCancelFail: 'Not cancelled at the bank — cancel it yourself', bcRejected: 'The bank rejected it',
    bkNone: 'No bed-bank bookings yet.', bkErr: 'Could not load the bed-bank bookings. Refresh the page.', bkOnlyOne: 'No other bank', bkNights: '{n} nights',
    bs_pending_payment: 'Awaiting payment', bs_paid: 'Paid', bs_booking: 'Booking with the bank', bs_confirmed: 'Confirmed', bs_book_failed: 'Booking failed',
    bs_cancel_requested: 'Cancel requested', bs_cancelled: 'Cancelled', bs_refunded: 'Refunded', bs_expired: 'Expired',
  });

  const kwd = (n) => `${Number(n).toFixed(3)} ${state.lang === 'ar' ? 'د.ك' : 'KWD'}`;
  const fmtDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString(state.lang === 'ar' ? 'ar-KW' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const TONE = { awaiting_supplier: 'accent', confirmed: 'good', declined: 'bad', cancelled: 'bad' };

  // Bed-bank bookings (grn_hotel_orders, admin-only RLS). Counted as sold once paid and not cancelled/refunded.
  const SOLD = ['paid', 'booking', 'confirmed', 'cancel_requested'];
  const BTONE = { paid: 'accent', booking: 'accent', confirmed: 'good', book_failed: 'bad', cancel_requested: 'bad', cancelled: 'bad' };
  // Confirmation state (row grn_instant_only_0102): we sell instant confirmation only; a booking the bank did not confirm at once
  // was cancelled at the bank by the server service and its traveler gets a full refund.
  const confirmLine = (o) => {
    const l = (k, tone = '') => `<div class="muted" style="font-size:12px;margin-top:2px${tone ? `;color:var(--${tone})` : ''}">${esc(t(k))}</div>`;
    if (o.status === 'confirmed' || (o.grn_status === 'confirmed' && ['cancel_requested', 'cancelled', 'refunded'].includes(o.status))) return l('bcInstant');
    if (o.status === 'booking') return l('bcWaiting');
    if (o.status !== 'book_failed' && !(o.status === 'refunded' && o.grn_status && o.grn_status !== 'confirmed')) return '';
    const bank = ['failed', 'rejected'].includes(o.grn_status) ? l('bcRejected') : o.grn_booking_reference ? l(o.cancelled_at ? 'bcCancelled' : 'bcCancelFail', o.cancelled_at ? '' : 'bad') : '';
    return bank + (o.status === 'book_failed' ? l('bcNot', 'bad') : '');
  };
  const missing = (e) => e && (e.code === 'PGRST205' || e.code === '42P01'); // table not created yet = no bookings
  async function bankSection() {
    const { data, error } = await sb.from('grn_hotel_orders').select('id, created_at, status, hotel_name, check_in, nights, bank, grn_booking_reference, grn_booking_id, grn_status, cancelled_at, net_amount, net_currency, fx_rate, price_kwd, bank_prices, is_test')
      .order('created_at', { ascending: false }).limit(500);
    const head = `<h2 style="margin:22px 0 4px">${esc(t('bkTitle'))}</h2><p class="muted" style="margin:0 0 10px;max-width:760px">${esc(t('bkSub'))}</p>`;
    if (error && !missing(error)) return `${head}<p class="notice bad">${esc(t('bkErr'))}</p>`;
    const rows = error ? [] : data || [];
    if (!rows.length) return `${head}<p class="muted">${esc(t('bkNone'))}</p>`;
    const num = 'style="white-space:nowrap;font-variant-numeric:tabular-nums"';
    const row = (o) => {
      const netK = Number(o.net_amount) * Number(o.fx_rate), bank = o.bank || 'GRN Connect';
      const others = (Array.isArray(o.bank_prices) ? o.bank_prices : []).filter((x) => x && x.bank !== bank);
      return `<tr>
        <td style="white-space:nowrap"><b dir="ltr">${esc(String(o.id).slice(0, 8).toUpperCase())}</b>${o.is_test ? ` <span class="badge">${esc(t('hoTest'))}</span>` : ''}<div class="muted" style="font-size:12px">${esc(fmtDate(o.created_at))}</div></td>
        <td><b>${esc(o.hotel_name || '—')}</b><div class="muted" style="font-size:12px">${esc(fmtDay(o.check_in))} · ${esc(t('bkNights', { n: o.nights }))}</div></td>
        <td style="white-space:nowrap"><b>${esc(bank)}</b></td>
        <td dir="ltr" style="white-space:nowrap">${esc(o.grn_booking_reference || o.grn_booking_id || '—')}</td>
        <td ${num}><span dir="ltr">${esc(o.net_currency)} ${Number(o.net_amount).toFixed(2)}</span><div class="muted" style="font-size:12px">${esc(kwd(netK))}</div></td>
        <td ${num}><b>${esc(kwd(o.price_kwd))}</b></td>
        <td ${num}>${SOLD.includes(o.status) ? esc(kwd(Number(o.price_kwd) - netK)) : '—'}</td>
        <td style="font-size:13px">${others.length ? others.map((x) => `<div><b>${esc(x.bank)}</b>: <span dir="ltr">${esc(kwd(x.net_kwd))}</span></div>`).join('') : `<span class="muted">${esc(t('bkOnlyOne'))}</span>`}</td>
        <td style="min-width:170px">${confirmLine(o) || '<span class="muted">—</span>'}</td>
        <td><span class="badge ${BTONE[o.status] || ''}">${esc(t('bs_' + o.status))}</span></td></tr>`;
    };
    return `${head}<div class="tbl-wrap"><table><thead><tr>${t('bkCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>`;
  }

  async function viewHotelOrders() {
    const [{ data, error }, bankHtml] = await Promise.all([sb.rpc('admin_hotel_orders'), bankSection()]);
    const head = `<div class="top"><div><h1>${esc(t('hoTitle'))}</h1><p class="muted" style="margin:4px 0 0;max-width:760px">${esc(t('hoSub'))}</p></div></div>`;
    if (error) return shell('hotelorders', `${head}<p class="notice bad">${esc(t('hoErr'))}</p>${bankHtml}`);
    const orders = data || [];
    const btn = (act, o, label, kind = 'ghost') => `<button class="btn ${kind} small" type="button" data-ho="${act}" data-id="${esc(o.id)}">${esc(t(label))}</button>`;
    const row = (o) => {
      const paid = !!o.paid_at && !['declined', 'cancelled', 'refunded'].includes(o.status);
      const paidKwd = Number(o.paid_kwd ?? o.price_kwd);
      return `<tr>
        <td style="white-space:nowrap"><b dir="ltr">${esc(o.ref)}</b>${o.is_test ? ` <span class="badge">${esc(t('hoTest'))}</span>` : ''}<div class="muted" style="font-size:12px">${esc(fmtDate(o.created_at))}</div></td>
        <td><b>${esc(o.hotel_name)}</b><div class="muted" style="font-size:12px">${esc(state.lang === 'ar' ? o.room_ar : o.room_en || o.room_ar)}${o.board ? ` · ${esc(t('hoBoard_' + o.board))}` : ''}</div><div class="muted" style="font-size:12px">${esc(fmtDay(o.check_in))} · ${esc(t('hoNights', { n: o.nights, r: o.rooms, g: o.guests }))}</div></td>
        <td>${esc(o.lead_name)}<div class="muted" style="font-size:12px" dir="ltr">${esc(o.lead_phone)}</div>${o.notes ? `<div class="muted" style="font-size:12px;max-width:220px">${esc(o.notes)}</div>` : ''}</td>
        <td style="white-space:nowrap"><b>${esc(kwd(o.price_kwd))}</b></td>
        <td style="white-space:nowrap"><span dir="ltr">${esc(o.currency)} ${Number(o.public_total).toFixed(2)}</span><div class="muted" style="font-size:12px">${esc(kwd(o.cost_kwd))}</div></td>
        <td style="white-space:nowrap">${paid ? esc(kwd(paidKwd - Number(o.cost_kwd) - Number(o.pay_fee_kwd || 0))) : '—'}</td>
        <td><span class="badge ${TONE[o.status] || ''}">${esc(t('hs_' + o.status))}</span>
          ${o.cancel_requested_at && ['awaiting_supplier', 'confirmed'].includes(o.status) ? `<div class="badge bad" style="margin-top:4px">${esc(t('hoCancelAsked'))}</div>` : ''}
          ${o.supplier_ref ? `<div class="muted" style="font-size:12px">${esc(t('hoRefNo'))}: <span dir="ltr">${esc(o.supplier_ref)}</span></div>` : ''}
          ${o.refund_kwd ? `<div class="muted" style="font-size:12px">${esc(kwd(o.refund_kwd))}</div>` : ''}
          ${o.decline_reason ? `<div class="muted" style="font-size:12px;max-width:200px">${esc(o.decline_reason)}</div>` : ''}</td>
        <td><div class="row" style="gap:6px;flex-wrap:wrap">${o.status === 'awaiting_supplier' ? btn('confirm', o, 'hoConfirm', '') + btn('decline', o, 'hoDecline') : ''}${o.status === 'confirmed' ? btn('refund', o, 'hoRefund') : ''}</div></td></tr>`;
    };
    shell('hotelorders', `${head}${orders.length
      ? `<div class="tbl-wrap"><table><thead><tr>${t('hoCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${orders.map(row).join('')}</tbody></table></div>`
      : `<p class="muted">${esc(t('hoNone'))}</p>`}${bankHtml}`);

    const all = [...document.querySelectorAll('[data-ho]')];
    all.forEach((b) => (b.onclick = async () => {
      const o = orders.find((x) => x.id === b.dataset.id), action = b.dataset.ho;
      const body = { action, order_id: o.id };
      const paidKwd = Number(o.paid_kwd ?? o.price_kwd);
      if (action === 'confirm') {
        const v = prompt(t('hoAskRef')); if (v === null) return;
        if (!v.trim()) return toast(t('hoNeedRef'));
        body.supplier_ref = v.trim();
      } else if (action === 'decline') {
        const v = prompt(t('hoAskReason', { n: kwd(paidKwd) })); if (v === null) return;
        if (!v.trim()) return toast(t('hoNeedReason'));
        body.reason = v.trim();
      } else if (action === 'refund') {
        const v = prompt(t('hoAskRefund')); if (v === null) return;
        if (!v.trim()) return toast(t('hoNeedReason'));
        const a = prompt(t('hoAskAmount', { n: kwd(paidKwd) }), paidKwd.toFixed(3)); if (a === null) return;
        const n = Math.round(Number(String(a).replace(',', '.')) * 1000) / 1000;
        if (!(n > 0 && n <= paidKwd)) return toast(t('hoBadAmount'));
        body.reason = v.trim(); body.amount = n;
      } else return;
      all.forEach((x) => (x.disabled = true)); // one action at a time: a second click could repeat a refund
      const { data: r, error: e } = await sb.functions.invoke('hotel-orders', { body });
      if (e || (r?.error && r.refunded !== false)) {
        let code = r?.error; try { code = (await e.context.json()).error || code; } catch {}
        toast(t(code === 'bad_status' ? 'hoBad' : 'hoFail'));
      } else toast(action === 'confirm' ? t('hoDone') : r.refunded ? t('hoRefunded', { n: kwd(r.refund_kwd) }) : t('hoRefundFail'));
      viewHotelOrders();
    }));
  }
  return { viewHotelOrders };
}
