// Admin: private transfer orders (Switzerland) and chauffeur bookings (Portugal). Lists orders and runs the admin actions of the `transfers`
// Edge Function: confirm, decline (full refund to the traveller), refund after confirmation and "supplier paid". The function re-checks the admin role.
export function installTransfers(ctx) {
  const { sb, state, t, esc, fmtDate, shell, toast, STR } = ctx;
  Object.assign(STR.ar, {
    navTransfers: 'توصيل المطار', trTitle: 'طلبات توصيل المطار',
    trSub: 'بعد ما يدفع المسافر يوصل الطلب للمورّد. إذا أكّد اضغط «تأكيد»، وإذا اعتذر اضغط «اعتذار» ويرجع المبلغ كامل للمسافر.',
    trNone: 'ما في طلبات بعد.', trErr: 'ما قدرنا نحمّل الطلبات. حدّث الصفحة.', trTest: 'تجربة',
    trHours: 'تنبيه info@ لو الشركة ما أكدت خلال (ساعات)', trHoursSave: 'حفظ', trHoursBad: 'اكتب رقم من 1 إلى 168.',
    trCols: ['الطلب', 'التوصيل', 'المسافر', 'السعر', 'للمورّد', 'الربح', 'الحالة', ''],
    ts_quote_requested: 'طلب تسعير — ينتظر ردك', ts_cancelled: 'ملغي', trQuote: 'أرسل السعر', trQuoteNo: 'ما نقدر', trSite: 'موقع الشركة',
    trAskNet: 'سعر الشركة الصافي (الرقم بس). سعر المسافر يتحسب تلقائياً بنفس عمولة التوصيل، وصالح 24 ساعة.', trAskCur: 'العملة: EUR أو CHF', trAskVeh: 'السيارة: sedan أو van أو two_vans أو sprinter_11 أو sprinter_15 أو eclass أو vclass', trAskNote: 'ملاحظة تطلع للمسافر (اختياري، مثل نوع السيارة)', trAskNo: 'سبب الاعتذار (يوصل للمسافر)', trQuoted: 'انرسل السعر للمسافر: {n}', trBadNum: 'اكتب رقم صحيح وعملة وسيارة من القائمة.',
    ts_pending_payment: 'بانتظار الدفع', ts_awaiting_supplier: 'بانتظار التأكيد', ts_confirmed: 'مؤكد', ts_declined: 'اعتذار — المبلغ ما رجع', ts_refunded: 'تم الاسترجاع',
    trConfirm: 'تأكيد', trDecline: 'اعتذار', trPaid: 'تم الدفع للمورّد', trPaidOn: 'دفعنا للمورّد', trRefNo: 'رقم التأكيد',
    trAskRef: 'اكتب رقم التأكيد من المورّد. بعد التأكيد توصل للمسافر فاتورة وإيميل، ويوصل للمورّد إيميل إن الحجز مؤكد. اسم المسافر ورقمه ينرسلون للمورّد تلقائياً قبل الموعد بيوم.',
    trAskReason: 'سبب الاعتذار (يقدر المسافر يشوفه). انتبه: بيرجع المبلغ كامل للمسافر على طول: {n}',
    trAskPaid: 'متأكد إنك دفعت فاتورة المورّد لهذا الطلب؟ هذا تسجيل فقط، ما يحوّل فلوس.',
    trNeedRef: 'رقم التأكيد مطلوب.', trNeedReason: 'سبب الاعتذار مطلوب.', trDone: 'تم', trRefunded: 'تم الاعتذار ورجع المبلغ كامل',
    trRefundFail: 'انسجل الاعتذار بس المبلغ ما رجع. رجّعه يدوي من MyFatoorah.', trBad: 'حالة الطلب تغيّرت. حدّث الصفحة.', trFail: 'ما تم الطلب، جرّب مرة ثانية.',
    trPax: '{p} ركاب · {b} شنط', trFrom: 'من المطار إلى', trTo: 'إلى المطار من',
    ts_cancelled: 'ملغي — المبلغ ما رجع', trRefund: 'إلغاء واسترجاع', trBack: 'العودة', trDropoff: 'الوصول', tr_arrival: 'من المطار', tr_departure: 'إلى المطار', tr_roundtrip: 'ذهاب وعودة',
    trAskRefund: 'سبب الإلغاء. انتبه: الحجز مؤكد، وبيرجع المبلغ كامل للمسافر على طول: {n}. بلّغ الشركة بالإلغاء بنفسك.', trRefundedOk: 'تم الإلغاء ورجع المبلغ كامل',
  });
  Object.assign(STR.en, {
    navTransfers: 'Airport transfers', trTitle: 'Airport transfer orders',
    trSub: 'Once the traveler pays, the request goes to the supplier. Press Confirm when they accept, or Decline to refund the traveler in full.',
    trNone: 'No orders yet.', trErr: 'Could not load the orders. Refresh the page.', trTest: 'Test',
    trHours: 'Alert info@ if the company has not confirmed within (hours)', trHoursSave: 'Save', trHoursBad: 'Enter a number from 1 to 168.',
    trCols: ['Order', 'Transfer', 'Traveler', 'Price', 'Supplier', 'Profit', 'Status', ''],
    ts_quote_requested: 'Quote request — needs your price', ts_cancelled: 'Cancelled', trQuote: 'Send price', trQuoteNo: 'Cannot do', trSite: 'Company site',
    trAskNet: 'The company net price (number only). The traveler price is worked out with the usual transfer commission and stays valid 24 hours.', trAskCur: 'Currency: EUR or CHF', trAskVeh: 'Vehicle: sedan, van, two_vans, sprinter_11, sprinter_15, eclass or vclass', trAskNote: 'Note shown to the traveler (optional, e.g. the car model)', trAskNo: 'Reason (sent to the traveler)', trQuoted: 'Price sent to the traveler: {n}', trBadNum: 'Enter a valid number, currency and a vehicle from the list.',
    ts_pending_payment: 'Awaiting payment', ts_awaiting_supplier: 'Awaiting confirmation', ts_confirmed: 'Confirmed', ts_declined: 'Declined — not refunded', ts_refunded: 'Refunded',
    trConfirm: 'Confirm', trDecline: 'Decline', trPaid: 'Supplier paid', trPaidOn: 'Supplier paid', trRefNo: 'Confirmation no.',
    trAskRef: 'Enter the supplier confirmation number. The traveler then gets an invoice and an e-mail, and the supplier is told the booking is confirmed. The traveler name and number go to the supplier automatically one day before the service.',
    trAskReason: 'Reason for declining (the traveler can see it). Note: the traveler is refunded in full right away: {n}',
    trAskPaid: 'Have you paid the supplier invoice for this order? This only records it; no money is moved.',
    trNeedRef: 'The confirmation number is required.', trNeedReason: 'A reason is required.', trDone: 'Done', trRefunded: 'Declined and refunded in full',
    trRefundFail: 'Declined, but the refund failed. Refund it manually in MyFatoorah.', trBad: 'The order status has changed. Refresh the page.', trFail: 'The request failed. Try again.',
    trPax: '{p} pax · {b} bags', trFrom: 'From the airport to', trTo: 'To the airport from',
    ts_cancelled: 'Cancelled — not refunded', trRefund: 'Cancel and refund', trBack: 'Return', trDropoff: 'Drop-off', tr_arrival: 'From the airport', tr_departure: 'To the airport', tr_roundtrip: 'Round trip',
    trAskRefund: 'Reason for cancelling. Note: this booking is confirmed and the traveler is refunded in full right away: {n}. Tell the company about the cancellation yourself.', trRefundedOk: 'Cancelled and refunded in full',
  });

  const kwd = (n) => `${Number(n).toFixed(3)} ${state.lang === 'ar' ? 'د.ك' : 'KWD'}`;
  const fmtDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString(state.lang === 'ar' ? 'ar-KW' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const TONE = { quote_requested: 'accent', awaiting_supplier: 'accent', confirmed: 'good', declined: 'bad', cancelled: 'bad' };

  async function viewTransfers() {
    const [{ data, error }, { data: cfg }] = await Promise.all([sb.rpc('admin_transfer_orders'), sb.from('transfer_settings').select('confirm_hours').eq('id', 1).maybeSingle()]);
    const hrs = cfg?.confirm_hours;
    const head = `<div class="top"><div><h1>${esc(t('trTitle'))}</h1><p class="muted" style="margin:4px 0 0;max-width:760px">${esc(t('trSub'))}</p></div></div>
      ${hrs ? `<form id="tr-hours" class="row" style="gap:8px;align-items:flex-end;margin:0 0 14px"><label class="f" style="margin:0">${esc(t('trHours'))}<input name="h" type="number" min="1" max="168" step="1" value="${esc(hrs)}" dir="ltr" style="width:110px"></label><button class="btn small" type="submit">${esc(t('trHoursSave'))}</button></form>` : ''}`;
    if (error) return shell('transfers', `${head}<p class="notice bad">${esc(t('trErr'))}</p>`);
    const orders = data || [];
    const btn = (act, o, label, kind = 'ghost') => `<button class="btn ${kind} small" type="button" data-tr="${act}" data-id="${esc(o.id)}">${esc(t(label))}</button>`;
    const row = (o) => {
      const dest = state.lang === 'ar' ? o.destination_ar : o.destination_en;
      const paid = !!o.paid_at && !['declined', 'cancelled', 'refunded'].includes(o.status);
      return `<tr>
        <td style="white-space:nowrap"><b dir="ltr">${esc(o.ref)}</b>${o.is_test ? ` <span class="badge">${esc(t('trTest'))}</span>` : ''}<div class="muted" style="font-size:12px">${esc(fmtDate(o.created_at))}</div></td>
        <td>${/_airport$/.test(o.direction) ? `${esc(t(o.direction === 'to_airport' ? 'trTo' : 'trFrom'))} ` : ''}<b>${esc(dest)}</b>${['arrival', 'departure', 'roundtrip'].includes(o.direction) ? ` · ${esc(t('tr_' + o.direction))}` : ''}${o.company ? `<div class="muted" style="font-size:12px">${esc(o.company)}${o.company_link ? ` · <a href="${esc(o.company_link)}" target="_blank" rel="noopener">${esc(t('trSite'))}</a>` : ''}</div>` : ''}<div class="muted" style="font-size:12px">${esc(fmtDay(o.service_date))} · <span dir="ltr">${esc(o.pickup_time)}</span>${o.flight_no ? ` · <span dir="ltr">${esc(o.flight_no)}</span>` : ''}</div><div class="muted" style="font-size:12px">${esc(o.hotel)}</div>${o.dropoff ? `<div class="muted" style="font-size:12px">${esc(t('trDropoff'))}: ${esc(o.dropoff)}</div>` : ''}${o.return_date ? `<div class="muted" style="font-size:12px">${esc(t('trBack'))}: ${esc(fmtDay(o.return_date))} · <span dir="ltr">${esc(o.return_time || '')}</span>${o.return_flight ? ` · <span dir="ltr">${esc(o.return_flight)}</span>` : ''}</div>` : ''}</td>
        <td>${esc(o.lead_name)}<div class="muted" style="font-size:12px" dir="ltr">${esc(o.lead_phone)}</div><div class="muted" style="font-size:12px">${esc(t('trPax', { p: o.pax, b: o.bags }))}</div>${o.notes ? `<div class="muted" style="font-size:12px;max-width:220px">${esc(o.notes)}</div>` : ''}</td>
        <td style="white-space:nowrap"><b>${esc(kwd(o.price_kwd))}</b></td>
        <td style="white-space:nowrap"><span dir="ltr">${esc(o.currency || 'CHF')} ${Number(o.net_amount ?? o.net_chf).toFixed(2)}</span><div class="muted" style="font-size:12px">${esc(kwd(o.cost_kwd))}</div></td>
        <td style="white-space:nowrap">${paid ? esc(kwd(Number(o.price_kwd) - Number(o.cost_kwd) - Number(o.pay_fee_kwd || 0))) : '—'}</td>
        <td><span class="badge ${TONE[o.status] || ''}">${esc(t('ts_' + o.status))}</span>
          ${o.supplier_ref ? `<div class="muted" style="font-size:12px">${esc(t('trRefNo'))}: <span dir="ltr">${esc(o.supplier_ref)}</span></div>` : ''}
          ${o.supplier_paid_at ? `<div class="muted" style="font-size:12px">${esc(t('trPaidOn'))}: ${esc(fmtDate(o.supplier_paid_at))}</div>` : ''}
          ${o.decline_reason ? `<div class="muted" style="font-size:12px;max-width:200px">${esc(o.decline_reason)}</div>` : ''}</td>
        <td><div class="row" style="gap:6px;flex-wrap:wrap">${o.status === 'quote_requested' ? btn('quote', o, 'trQuote', '') + btn('quote_no', o, 'trQuoteNo') : ''}${o.status === 'awaiting_supplier' ? btn('confirm', o, 'trConfirm', '') + btn('decline', o, 'trDecline') : ''}${o.status === 'confirmed' && !o.supplier_paid_at ? btn('supplier_paid', o, 'trPaid') : ''}</div></td></tr>`;
    };
    shell('transfers', `${head}${orders.length
      ? `<div class="tbl-wrap"><table><thead><tr>${t('trCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${orders.map(row).join('')}</tbody></table></div>`
      : `<p class="muted">${esc(t('trNone'))}</p>`}`);

    const hf = document.getElementById('tr-hours');
    if (hf) hf.onsubmit = async (e) => {
      e.preventDefault();
      const h = Math.round(Number(new FormData(hf).get('h')));
      if (!(h >= 1 && h <= 168)) return toast(t('trHoursBad'));
      const { error: he } = await sb.from('transfer_settings').update({ confirm_hours: h }).eq('id', 1);
      toast(he ? t('trFail') : t('trDone'));
    };
    const all = [...document.querySelectorAll('[data-tr]')];
    all.forEach((b) => (b.onclick = async () => {
      const o = orders.find((x) => x.id === b.dataset.id), action = b.dataset.tr;
      const body = { action, order_id: o.id };
      // Price quotes (companies we book on their own site): answered with database functions, not the payment service.
      if (action === 'quote' || action === 'quote_no') {
        let args;
        if (action === 'quote') {
          const net = prompt(t('trAskNet')); if (net === null) return;
          const cur = prompt(t('trAskCur'), 'EUR'); if (cur === null) return;
          const veh = prompt(t('trAskVeh'), o.pax > 7 ? 'sprinter_11' : o.pax > 3 ? 'van' : 'sedan'); if (veh === null) return;
          const note = prompt(t('trAskNote'), ''); if (note === null) return;
          const n = Number(String(net).replace(',', '.'));
          if (!(n > 0) || !['EUR', 'CHF'].includes(cur.trim().toUpperCase()) || !['sedan', 'van', 'two_vans', 'sprinter_11', 'sprinter_15', 'eclass', 'vclass'].includes(veh.trim())) return toast(t('trBadNum'));
          args = ['admin_quote_transfer', { p_order: o.id, p_net: n, p_currency: cur.trim().toUpperCase(), p_vehicle: veh.trim(), p_note: note.trim() || null }];
        } else {
          const v = prompt(t('trAskNo')); if (v === null) return;
          if (!v.trim()) return toast(t('trNeedReason'));
          args = ['admin_quote_decline', { p_order: o.id, p_reason: v.trim() }];
        }
        all.forEach((x) => (x.disabled = true));
        const { data: pr, error: qe } = await sb.rpc(...args);
        toast(qe ? t(/bad_status/.test(qe.message || '') ? 'trBad' : 'trFail') : action === 'quote' ? t('trQuoted', { n: kwd(pr) }) : t('trDone'));
        return viewTransfers();
      }
      if (action === 'confirm') {
        const v = prompt(t('trAskRef')); if (v === null) return;
        if (!v.trim()) return toast(t('trNeedRef'));
        body.supplier_ref = v.trim();
      } else if (action === 'decline') {
        const v = prompt(t('trAskReason', { n: kwd(o.price_kwd) })); if (v === null) return;
        if (!v.trim()) return toast(t('trNeedReason'));
        body.reason = v.trim();
      } else if (action === 'refund') {
        const v = prompt(t('trAskRefund', { n: kwd(o.price_kwd) })); if (v === null) return;
        if (!v.trim()) return toast(t('trNeedReason'));
        body.reason = v.trim();
      } else if (!confirm(t('trAskPaid'))) return;
      all.forEach((x) => (x.disabled = true)); // one action at a time: a second click could repeat a refund
      const { data: r, error: e } = await sb.functions.invoke('transfers', { body });
      if (e || r?.error && r.refunded !== false) {
        let code = r?.error; try { code = (await e.context.json()).error || code; } catch {}
        toast(t(code === 'bad_status' ? 'trBad' : 'trFail'));
      } else toast(t(!['decline', 'refund'].includes(action) ? 'trDone' : !r.refunded ? 'trRefundFail' : action === 'refund' ? 'trRefundedOk' : 'trRefunded'));
      viewTransfers();
    }));
  }
  return { viewTransfers };
}
