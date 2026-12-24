// Admin: Disneyland Paris ticket orders and Hotel + Tickets requests (quote -> pay -> book; cancel per Disney's fees).
// Ticket orders paid in the app. Lists orders and runs the two admin actions of the `disney`
// Edge Function: confirm (tickets bought in the Trade Portal) and decline (full refund to the traveller). The function re-checks the admin role.
export function installDisney(ctx) {
  const { sb, state, t, esc, fmtDate, shell, toast, STR } = ctx;
  Object.assign(STR.ar, {
    navDisney: 'ديزني باريس', dnTitle: 'طلبات تذاكر ديزني لاند باريس',
    dnSub: 'بعد ما يدفع المسافر اشترِ التذاكر من Trade Portal، ثم اضغط «تم إصدار التذاكر» وحط رقم الحجز ورابط التذاكر. إذا ما توفرت اضغط «اعتذار» ويرجع المبلغ كامل للمسافر.',
    dnNone: 'ما في طلبات بعد.', dnErr: 'ما قدرنا نحمّل الطلبات. حدّث الصفحة.', dnTest: 'تجربة',
    dnCols: ['الطلب', 'التذاكر', 'المسافر', 'السعر', 'التكلفة', 'الربح', 'الحالة', ''],
    ds_pending_payment: 'بانتظار الدفع', ds_expired: 'انتهى بدون دفع', ds_awaiting_tickets: 'بانتظار التذاكر', ds_confirmed: 'تم الإصدار', ds_declined: 'اعتذار — المبلغ ما رجع', ds_refunded: 'تم الاسترجاع',
    dnConfirm: 'تم إصدار التذاكر', dnDecline: 'اعتذار', dnRefNo: 'رقم الحجز', dnTickets: 'التذاكر',
    dnAskRef: 'اكتب رقم الحجز من Disney Trade Portal.', dnAskUrl: 'الصق رابط التذاكر (يبدأ بـ https://) — يشوفه المسافر في التطبيق. تقدر تتركه فاضي.',
    dnAskReason: 'سبب الاعتذار (يقدر المسافر يشوفه). انتبه: بيرجع المبلغ كامل للمسافر على طول: {n}',
    dnNeedRef: 'رقم الحجز مطلوب.', dnNeedReason: 'سبب الاعتذار مطلوب.', dnBadUrl: 'الرابط لازم يبدأ بـ https://', dnDone: 'تم', dnRefunded: 'تم الاعتذار ورجع المبلغ كامل',
    dnRefundFail: 'انسجل الاعتذار بس المبلغ ما رجع. رجّعه يدوي من MyFatoorah.', dnBad: 'حالة الطلب تغيّرت. حدّث الصفحة.', dnFail: 'ما تم الطلب، جرّب مرة ثانية.',
    dnPax: '{a} بالغ · {c} طفل', dnOneDay: 'يوم واحد', dnDays: '{n} أيام', dnPark1: 'حديقة واحدة', dnPark2: 'حديقتين',
    dnHotelSub: 'فنادق ديزني (فندق + تذاكر): ابحث في Trade Portal بنفس التاريخ والليالي والغرف وأعمار الأطفال، واضغط «أرسل السعر» وحط السعر الإجمالي باليورو كما هو (التطبيق يحوّله للدينار بدون زيادة). بعد الدفع احجز واضغط «تم الحجز» وحط رقم حجز ديزني. لو المسافر طلب إلغاء: ألغِ في Trade Portal ثم اضغط «تم الإلغاء» ويرجع له المبلغ ناقص رسوم ديزني.',
    ds_requested: 'يبي سعر', ds_quoted: 'أرسلنا السعر', ds_cancel_requested: 'يبي يلغي', ds_cancelled: 'ملغي',
    dnQuote: 'أرسل السعر', dnNoAvail: 'ما توفر', dnBooked: 'تم الحجز', dnCancelDone: 'تم الإلغاء عند ديزني',
    dnAskEur: 'السعر الإجمالي باليورو من Trade Portal (شامل الضرائب والرسوم):', dnAskRoom: 'نوع الغرفة والباقة كما في Trade Portal (يشوفه المسافر):',
    dnAskNote: 'ملاحظة للمسافر (اختياري، مثلاً: بدون إفطار):', dnAskHours: 'صلاحية السعر بالساعات (1–72):', dnQuoted: 'انرسل السعر: {n}',
    dnAskFee: 'رسوم الإلغاء بالدينار (حسب سياسة ديزني: {f}). غيّرها لو ديزني خصمت أقل. يرجع للمسافر السعر ناقص الرسوم فوراً.',
    dnCancelled: 'انلغى ورجع للمسافر {n}', dnBadNum: 'رقم غير صحيح.', dnRooms: 'الغرف', dnNoteT: 'طلب المسافر', dnFee: 'رسوم الإلغاء',
    dnNights: '{n} ليالي', dnChildAges: 'أعمار الأطفال',
  });
  Object.assign(STR.en, {
    navDisney: 'Disney Paris', dnTitle: 'Disneyland Paris ticket orders',
    dnSub: 'Once the traveler pays, buy the tickets in the Trade Portal, then press "Tickets issued" and add the booking number and ticket link. If not available, press Decline to refund the traveler in full.',
    dnNone: 'No orders yet.', dnErr: 'Could not load the orders. Refresh the page.', dnTest: 'Test',
    dnCols: ['Order', 'Tickets', 'Traveler', 'Price', 'Cost', 'Profit', 'Status', ''],
    ds_pending_payment: 'Awaiting payment', ds_expired: 'Expired unpaid', ds_awaiting_tickets: 'Awaiting tickets', ds_confirmed: 'Issued', ds_declined: 'Declined — not refunded', ds_refunded: 'Refunded',
    dnConfirm: 'Tickets issued', dnDecline: 'Decline', dnRefNo: 'Booking no.', dnTickets: 'Tickets',
    dnAskRef: 'Enter the Disney Trade Portal booking number.', dnAskUrl: 'Paste the ticket link (starting with https://). The traveler sees it in the app. You can leave it empty.',
    dnAskReason: 'Reason for declining (the traveler can see it). Note: the traveler is refunded in full right away: {n}',
    dnNeedRef: 'The booking number is required.', dnNeedReason: 'A reason is required.', dnBadUrl: 'The link must start with https://', dnDone: 'Done', dnRefunded: 'Declined and refunded in full',
    dnRefundFail: 'Declined, but the refund failed. Refund it manually in MyFatoorah.', dnBad: 'The order status has changed. Refresh the page.', dnFail: 'The request failed. Try again.',
    dnPax: '{a} adults · {c} children', dnOneDay: '1 day', dnDays: '{n} days', dnPark1: '1 park', dnPark2: '2 parks',
    dnHotelSub: 'Disney hotels (Hotel + Tickets): search the Trade Portal with the same date, nights, rooms and child ages, press "Send price" and enter the total in EUR as shown (the app converts it to KWD with nothing added). After payment, book and press "Booked" with the Disney booking number. If the traveler asks to cancel: cancel in the Trade Portal, then press "Cancelled at Disney" to refund the price less Disney\'s fee.',
    ds_requested: 'Wants a price', ds_quoted: 'Price sent', ds_cancel_requested: 'Wants to cancel', ds_cancelled: 'Cancelled',
    dnQuote: 'Send price', dnNoAvail: 'Not available', dnBooked: 'Booked', dnCancelDone: 'Cancelled at Disney',
    dnAskEur: 'Total price in EUR from the Trade Portal (taxes and fees included):', dnAskRoom: 'Room and package as in the Trade Portal (the traveler sees it):',
    dnAskNote: 'Note for the traveler (optional, e.g. breakfast not included):', dnAskHours: 'Price valid for how many hours (1–72):', dnQuoted: 'Price sent: {n}',
    dnAskFee: 'Cancellation fee in KWD (Disney policy: {f}). Change it if Disney charged less. The traveler is refunded the price less the fee right away.',
    dnCancelled: 'Cancelled, {n} refunded', dnBadNum: 'Invalid number.', dnRooms: 'Rooms', dnNoteT: 'Traveler request', dnFee: 'Cancellation fee',
    dnNights: '{n} nights', dnChildAges: 'child ages',
  });

  const kwd = (n) => `${Number(n).toFixed(3)} ${state.lang === 'ar' ? 'د.ك' : 'KWD'}`;
  const fmtDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString(state.lang === 'ar' ? 'ar-KW' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const TONE = { awaiting_tickets: 'accent', confirmed: 'good', declined: 'bad', requested: 'accent', cancel_requested: 'accent' };
  const HOTELS = { disneyland_hotel: 'Disneyland Hotel', new_york: 'Disney Hotel New York – The Art of Marvel', newport_bay: 'Disney Newport Bay Club',
    sequoia_lodge: 'Disney Sequoia Lodge', cheyenne: 'Disney Hotel Cheyenne', santa_fe: 'Disney Hotel Santa Fe', davy_crockett: 'Disney Davy Crockett Ranch' };
  const roomsTxt = (rs) => (Array.isArray(rs) ? rs : []).map((r, i) => `${i + 1}) ${t('dnPax', { a: r.adults, c: (r.child_ages || []).length })}${(r.child_ages || []).length ? ` (${t('dnChildAges')}: ${r.child_ages.join(', ')})` : ''}`).join('<br>');

  async function viewDisney() {
    const { data, error } = await sb.rpc('admin_disney_orders');
    const head = `<div class="top"><div><h1>${esc(t('dnTitle'))}</h1><p class="muted" style="margin:4px 0 0;max-width:760px">${esc(t('dnSub'))}</p><p class="muted" style="margin:4px 0 0;max-width:760px">${esc(t('dnHotelSub'))}</p></div></div>`;
    if (error) return shell('disney', `${head}<p class="notice bad">${esc(t('dnErr'))}</p>`);
    const orders = data || [];
    const btn = (act, o, label, kind = 'ghost') => `<button class="btn ${kind} small" type="button" data-dn="${act}" data-id="${esc(o.id)}">${esc(t(label))}</button>`;
    const row = (o) => {
      const hotel = o.kind === 'hotel';
      const paid = !!o.paid_at && !['declined', 'refunded', 'cancel_requested', 'cancelled'].includes(o.status);
      const what = hotel ? `${HOTELS[o.hotel_code] || o.hotel_code} · ${t('dnNights', { n: o.nights })}` : o.days === 1 ? `${t('dnOneDay')} · ${t(o.parks === 1 ? 'dnPark1' : 'dnPark2')}` : `${t('dnDays', { n: o.days })} · ${t('dnPark2')}`;
      return `<tr>
        <td style="white-space:nowrap"><b dir="ltr">${esc(o.ref)}</b>${o.is_test ? ` <span class="badge">${esc(t('dnTest'))}</span>` : ''}<div class="muted" style="font-size:12px">${esc(fmtDate(o.created_at))}</div></td>
        <td><b>${esc(fmtDay(o.visit_date))}</b><div class="muted" style="font-size:12px">${esc(what)}${hotel ? '' : ` · <span dir="ltr">${esc(o.product)}</span>`}</div><div class="muted" style="font-size:12px">${hotel ? roomsTxt(o.rooms).split('<br>').map(esc).join('<br>') : esc(t('dnPax', { a: o.adults, c: o.children }))}</div>${o.room_type ? `<div style="font-size:12px">${esc(o.room_type)}</div>` : ''}${o.traveller_note ? `<div class="muted" style="font-size:12px;max-width:240px">${esc(t('dnNoteT'))}: ${esc(o.traveller_note)}</div>` : ''}</td>
        <td>${esc(o.lead_name)}${o.lead_phone ? `<div class="muted" style="font-size:12px" dir="ltr">${esc(o.lead_phone)}</div>` : ''}${o.lead_email ? `<div class="muted" style="font-size:12px" dir="ltr">${esc(o.lead_email)}</div>` : ''}</td>
        <td style="white-space:nowrap"><b>${esc(kwd(o.price_kwd))}</b></td>
        <td style="white-space:nowrap"><span dir="ltr">€ ${Number(o.net_eur).toFixed(2)}</span><div class="muted" style="font-size:12px">${esc(kwd(o.cost_kwd))}</div></td>
        <td style="white-space:nowrap">${paid ? esc(kwd(Number(o.price_kwd) - Number(o.cost_kwd) - Number(o.pay_fee_kwd || 0))) : '—'}</td>
        <td><span class="badge ${TONE[o.status] || ''}">${esc(t('ds_' + o.status))}</span>
          ${o.supplier_ref ? `<div class="muted" style="font-size:12px">${esc(t('dnRefNo'))}: <span dir="ltr">${esc(o.supplier_ref)}</span></div>` : ''}
          ${o.tickets_url && /^https:\/\//i.test(o.tickets_url) ? `<div style="font-size:12px"><a href="${esc(o.tickets_url)}" target="_blank" rel="noopener">${esc(t('dnTickets'))}</a></div>` : ''}
          ${o.decline_reason ? `<div class="muted" style="font-size:12px;max-width:200px">${esc(o.decline_reason)}</div>` : ''}
          ${o.cancel_fee_kwd != null ? `<div class="muted" style="font-size:12px">${esc(t('dnFee'))}: ${esc(kwd(o.cancel_fee_kwd))}</div>` : ''}</td>
        <td><div class="row" style="gap:6px;flex-wrap:wrap">${
          o.status === 'awaiting_tickets' ? btn('confirm', o, hotel ? 'dnBooked' : 'dnConfirm', '') + btn('decline', o, 'dnDecline')
          : hotel && ['requested', 'quoted', 'expired'].includes(o.status) ? btn('quote', o, 'dnQuote', '') + btn('noavail', o, 'dnNoAvail')
          : hotel && o.status === 'cancel_requested' ? btn('cancel', o, 'dnCancelDone', '') : ''}</div></td></tr>`;
    };
    shell('disney', `${head}${orders.length
      ? `<div class="tbl-wrap"><table><thead><tr>${t('dnCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${orders.map(row).join('')}</tbody></table></div>`
      : `<p class="muted">${esc(t('dnNone'))}</p>`}`);

    const all = [...document.querySelectorAll('[data-dn]')];
    all.forEach((b) => (b.onclick = async () => {
      const o = orders.find((x) => x.id === b.dataset.id), action = b.dataset.dn;
      const body = { action, order_id: o.id };
      if (action === 'quote' || action === 'noavail') {
        let res;
        if (action === 'quote') {
          const eur = Number(String(prompt(t('dnAskEur')) ?? '').replace(/[^\d.]/g, ''));
          if (!(eur > 0)) return toast(t('dnBadNum'));
          const room = prompt(t('dnAskRoom'), o.room_type || ''); if (room === null) return;
          if (!room.trim()) return toast(t('dnNeedRef'));
          const note = prompt(t('dnAskNote'), o.quote_note || ''); if (note === null) return;
          const hrs = Number(prompt(t('dnAskHours'), '24')); if (!(hrs >= 1 && hrs <= 72)) return toast(t('dnBadNum'));
          res = await sb.rpc('admin_quote_disney_hotel', { p_id: o.id, p_total_eur: eur, p_room_type: room.trim(), p_note: note.trim() || null, p_valid_hours: Math.round(hrs) });
          if (!res.error) toast(t('dnQuoted', { n: kwd(res.data) }));
        } else {
          const v = prompt(t('dnAskReason', { n: '—' })); if (v === null) return;
          if (!v.trim()) return toast(t('dnNeedReason'));
          res = await sb.rpc('admin_decline_disney_hotel', { p_id: o.id, p_reason: v.trim() });
          if (!res.error) toast(t('dnDone'));
        }
        if (res.error) toast(t(/bad_status/.test(res.error.message) ? 'dnBad' : 'dnFail'));
        return viewDisney();
      }
      if (action === 'cancel') {
        const v = prompt(t('dnAskFee', { f: kwd(o.cancel_fee_kwd) }), String(o.cancel_fee_kwd ?? '')); if (v === null) return;
        const fee = Number(v); if (!(fee >= 0 && fee <= Number(o.price_kwd))) return toast(t('dnBadNum'));
        body.fee_kwd = fee;
      } else if (action === 'confirm') {
        const v = prompt(t('dnAskRef')); if (v === null) return;
        if (!v.trim()) return toast(t('dnNeedRef'));
        const u = prompt(t('dnAskUrl')); if (u === null) return;
        if (u.trim() && !/^https:\/\//i.test(u.trim())) return toast(t('dnBadUrl'));
        body.supplier_ref = v.trim(); body.tickets_url = u.trim();
      } else {
        const v = prompt(t('dnAskReason', { n: kwd(o.price_kwd) })); if (v === null) return;
        if (!v.trim()) return toast(t('dnNeedReason'));
        body.reason = v.trim();
      }
      all.forEach((x) => (x.disabled = true)); // one action at a time: a second click could repeat a refund
      const { data: r, error: e } = await sb.functions.invoke('disney', { body });
      if (e || r?.error && r.refunded !== false) {
        let code = r?.error; try { code = (await e.context.json()).error || code; } catch {}
        toast(t(code === 'bad_status' ? 'dnBad' : 'dnFail'));
      } else if (action === 'cancel') toast(r.refunded === false && r.refund_kwd > 0 ? t('dnRefundFail') : t('dnCancelled', { n: kwd(r.refund_kwd || 0) }));
      else toast(t(action !== 'decline' ? 'dnDone' : r.refunded ? 'dnRefunded' : 'dnRefundFail'));
      viewDisney();
    }));
  }
  return { viewDisney };
}
