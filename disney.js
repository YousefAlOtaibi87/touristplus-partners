// Admin: Disneyland Paris ticket orders paid in the app. Lists orders and runs the two admin actions of the `disney`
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
  });

  const kwd = (n) => `${Number(n).toFixed(3)} ${state.lang === 'ar' ? 'د.ك' : 'KWD'}`;
  const fmtDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString(state.lang === 'ar' ? 'ar-KW' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const TONE = { awaiting_tickets: 'accent', confirmed: 'good', declined: 'bad' };

  async function viewDisney() {
    const { data, error } = await sb.rpc('admin_disney_orders');
    const head = `<div class="top"><div><h1>${esc(t('dnTitle'))}</h1><p class="muted" style="margin:4px 0 0;max-width:760px">${esc(t('dnSub'))}</p></div></div>`;
    if (error) return shell('disney', `${head}<p class="notice bad">${esc(t('dnErr'))}</p>`);
    const orders = data || [];
    const btn = (act, o, label, kind = 'ghost') => `<button class="btn ${kind} small" type="button" data-dn="${act}" data-id="${esc(o.id)}">${esc(t(label))}</button>`;
    const row = (o) => {
      const paid = !!o.paid_at && !['declined', 'refunded'].includes(o.status);
      const what = o.days === 1 ? `${t('dnOneDay')} · ${t(o.parks === 1 ? 'dnPark1' : 'dnPark2')}` : `${t('dnDays', { n: o.days })} · ${t('dnPark2')}`;
      return `<tr>
        <td style="white-space:nowrap"><b dir="ltr">${esc(o.ref)}</b>${o.is_test ? ` <span class="badge">${esc(t('dnTest'))}</span>` : ''}<div class="muted" style="font-size:12px">${esc(fmtDate(o.created_at))}</div></td>
        <td><b>${esc(fmtDay(o.visit_date))}</b><div class="muted" style="font-size:12px">${esc(what)} · <span dir="ltr">${esc(o.product)}</span></div><div class="muted" style="font-size:12px">${esc(t('dnPax', { a: o.adults, c: o.children }))}</div></td>
        <td>${esc(o.lead_name)}${o.lead_phone ? `<div class="muted" style="font-size:12px" dir="ltr">${esc(o.lead_phone)}</div>` : ''}${o.lead_email ? `<div class="muted" style="font-size:12px" dir="ltr">${esc(o.lead_email)}</div>` : ''}</td>
        <td style="white-space:nowrap"><b>${esc(kwd(o.price_kwd))}</b></td>
        <td style="white-space:nowrap"><span dir="ltr">€ ${Number(o.net_eur).toFixed(2)}</span><div class="muted" style="font-size:12px">${esc(kwd(o.cost_kwd))}</div></td>
        <td style="white-space:nowrap">${paid ? esc(kwd(Number(o.price_kwd) - Number(o.cost_kwd) - Number(o.pay_fee_kwd || 0))) : '—'}</td>
        <td><span class="badge ${TONE[o.status] || ''}">${esc(t('ds_' + o.status))}</span>
          ${o.supplier_ref ? `<div class="muted" style="font-size:12px">${esc(t('dnRefNo'))}: <span dir="ltr">${esc(o.supplier_ref)}</span></div>` : ''}
          ${o.tickets_url && /^https:\/\//i.test(o.tickets_url) ? `<div style="font-size:12px"><a href="${esc(o.tickets_url)}" target="_blank" rel="noopener">${esc(t('dnTickets'))}</a></div>` : ''}
          ${o.decline_reason ? `<div class="muted" style="font-size:12px;max-width:200px">${esc(o.decline_reason)}</div>` : ''}</td>
        <td><div class="row" style="gap:6px;flex-wrap:wrap">${o.status === 'awaiting_tickets' ? btn('confirm', o, 'dnConfirm', '') + btn('decline', o, 'dnDecline') : ''}</div></td></tr>`;
    };
    shell('disney', `${head}${orders.length
      ? `<div class="tbl-wrap"><table><thead><tr>${t('dnCols').map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${orders.map(row).join('')}</tbody></table></div>`
      : `<p class="muted">${esc(t('dnNone'))}</p>`}`);

    const all = [...document.querySelectorAll('[data-dn]')];
    all.forEach((b) => (b.onclick = async () => {
      const o = orders.find((x) => x.id === b.dataset.id), action = b.dataset.dn;
      const body = { action, order_id: o.id };
      if (action === 'confirm') {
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
      } else toast(t(action !== 'decline' ? 'dnDone' : r.refunded ? 'dnRefunded' : 'dnRefundFail'));
      viewDisney();
    }));
  }
  return { viewDisney };
}
