// Booking flow on the agency side (Dec 2026):
//  1) After the traveler accepts an offer, the agency confirms price and availability; the traveler can pay only then.
//     A changed price needs a reason, and the traveler must approve it in the app before paying.
//  2) Changes and cancellations of a paid booking are requested by the traveler inside the app and handled here
//     by the same agency (quote a price difference, reject with a reason, or mark done).
export function installBookFlow(ctx) {
  const { sb, t, esc, money, fmtDate, toast, route } = ctx;
  const STR = {
    ar: {
      bfConfirm: 'تأكيد السعر والتوفر', bfConfirmed: 'تم تأكيد السعر', bfWaitTraveler: 'بانتظار موافقة المسافر على السعر الجديد',
      bfTitle: 'تأكيد السعر والتوفر', bfIntro: 'تأكد من توفر الغرفة والطيران وكل الخدمات بنفس السعر قبل التأكيد. المسافر ما يقدر يدفع إلا بعد تأكيدك.',
      bfSame: 'السعر نفسه ومتوفر', bfNewPrice: 'السعر الجديد (د.ك) — اتركه فاضي إذا السعر نفسه', bfReason: 'سبب تغيير السعر (يشوفه المسافر)',
      bfSave: 'تأكيد', bfCancel: 'إلغاء', bfDone: 'تم التأكيد، وبيوصل المسافر إشعار عشان يدفع.', bfErrNote: 'اكتب سبب تغيير السعر.', bfErrPaid: 'الحجز مدفوع، ما يحتاج تأكيد.',
      bfErr: 'تعذّر التأكيد. حاول مرة ثانية.',
      chTitle: 'طلبات تعديل الحجوزات', chNone: 'ما في طلبات تعديل مفتوحة.', ch_modify: 'تعديل', ch_cancel: 'إلغاء',
      chs_open: 'جديد', chs_quoted: 'بانتظار موافقة المسافر', chs_accepted: 'وافق المسافر — نفّذ التعديل', chs_declined: 'رفض المسافر', chs_rejected: 'مرفوض', chs_done: 'تم',
      chDiff: 'فرق السعر (د.ك، 0 إذا بدون فرق، بالسالب إذا مبلغ مسترد)', chNote: 'ردك للمسافر', chQuote: 'إرسال العرض للمسافر', chReject: 'رفض', chDoneBtn: 'تم التنفيذ',
      chSaved: 'تم إرسال الرد للمسافر.', chErr: 'تعذّر حفظ الرد. اكتب ردك وحاول مرة ثانية.', chRule: 'أي تعديل أو إلغاء يتم عن طريق التطبيق فقط، ووفق سياسة الفندق أو مزوّد الخدمة.',
    },
    en: {
      bfConfirm: 'Confirm price & availability', bfConfirmed: 'Price confirmed', bfWaitTraveler: 'Waiting for the traveler to approve the new price',
      bfTitle: 'Confirm price and availability', bfIntro: 'Check that the room, flights and every service are available at this price before confirming. The traveler can pay only after you confirm.',
      bfSame: 'Same price and available', bfNewPrice: 'New price (KWD) — leave empty if unchanged', bfReason: 'Reason for the price change (shown to the traveler)',
      bfSave: 'Confirm', bfCancel: 'Cancel', bfDone: 'Confirmed. The traveler will be notified to pay.', bfErrNote: 'Write the reason for the price change.', bfErrPaid: 'This booking is already paid.',
      bfErr: 'Could not confirm. Please try again.',
      chTitle: 'Booking change requests', chNone: 'No open change requests.', ch_modify: 'Change', ch_cancel: 'Cancellation',
      chs_open: 'New', chs_quoted: 'Waiting for the traveler', chs_accepted: 'Traveler accepted — make the change', chs_declined: 'Traveler declined', chs_rejected: 'Rejected', chs_done: 'Done',
      chDiff: 'Price difference (KWD; 0 if none, negative for a refund)', chNote: 'Your reply to the traveler', chQuote: 'Send to the traveler', chReject: 'Reject', chDoneBtn: 'Mark done',
      chSaved: 'Reply sent to the traveler.', chErr: 'Could not save the reply. Write your reply and try again.', chRule: 'Changes and cancellations are handled in the app only, under the hotel or supplier policy.',
    },
  };
  Object.keys(STR).forEach((l) => Object.assign(ctx.STR[l], STR[l]));

  // Cell for the bookings table (before payment).
  const confirmCell = (o, paid) => {
    if (paid) return '';
    if (!o.price_confirmed_at) return `<button class="btn small" type="button" data-cp="${esc(o.id)}" data-price="${esc(o.price)}">${esc(t('bfConfirm'))}</button>`;
    if (o.confirmed_price != null && !o.price_change_accepted_at) return `<span class="badge accent">${esc(t('bfWaitTraveler'))} · ${esc(money(o.confirmed_price))}</span>`;
    return `<span class="badge good">${esc(t('bfConfirmed'))}</span>`;
  };

  function openConfirm(id, price) {
    const d = document.createElement('div');
    d.className = 'modal-back';
    d.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px';
    d.innerHTML = `<form class="card" style="max-width:460px;width:100%;display:grid;gap:10px">
      <h2 style="margin:0">${esc(t('bfTitle'))}</h2><p class="muted" style="margin:0">${esc(t('bfIntro'))}</p>
      <p style="margin:0"><b>${esc(money(price))}</b></p>
      <label class="f">${esc(t('bfNewPrice'))}<input name="price" type="number" min="0.001" step="0.001" dir="ltr"></label>
      <label class="f">${esc(t('bfReason'))}<textarea name="note" rows="2" maxlength="500"></textarea></label>
      <div class="err" hidden></div>
      <div class="row" style="gap:8px"><button class="btn ghost" type="button" data-x>${esc(t('bfCancel'))}</button><button class="btn grow" type="submit">${esc(t('bfSave'))}</button></div></form>`;
    document.body.appendChild(d);
    const f = d.querySelector('form'), err = d.querySelector('.err');
    d.querySelector('[data-x]').onclick = () => d.remove();
    f.onsubmit = async (e) => {
      e.preventDefault();
      const p = f.price.value.trim() === '' ? null : Number(f.price.value);
      const note = f.note.value.trim();
      if (p != null && p !== Number(price) && note.length < 5) { err.textContent = t('bfErrNote'); err.hidden = false; return; }
      f.querySelector('[type=submit]').disabled = true;
      const { error } = await sb.rpc('agency_confirm_price', { p_offer: id, p_price: p, p_note: note || null });
      if (error) {
        const m = error.message || '';
        err.textContent = m.includes('already_paid') ? t('bfErrPaid') : m.includes('note_required') ? t('bfErrNote') : t('bfErr');
        err.hidden = false; f.querySelector('[type=submit]').disabled = false; return;
      }
      d.remove(); toast(t('bfDone')); route();
    };
  }
  function wireConfirm() {
    document.querySelectorAll('[data-cp]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); openConfirm(b.dataset.cp, b.dataset.price); }));
  }

  async function changesHtml() {
    const { data, error } = await sb.from('booking_changes').select('*, offer:offers(id, rfq:rfqs(destination, depart, traveler_name))')
      .in('status', ['open', 'quoted', 'accepted']).order('created_at', { ascending: false });
    if (error) return `<p class="notice bad">${esc(t('errGeneric'))}</p>`;
    const items = (data || []).map((c) => `<div class="card" style="display:grid;gap:8px" data-ch="${esc(c.id)}">
      <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(t('ch_' + c.kind))} · ${esc(c.offer?.rfq?.destination || '')} · ${esc(c.offer?.rfq?.depart || '')} · ${esc(c.offer?.rfq?.traveler_name || '')}</b>
        <span class="badge ${c.status === 'accepted' ? 'good' : 'accent'}">${esc(t('chs_' + c.status))}</span></div>
      <div style="white-space:pre-wrap">${esc(c.details)}</div>
      <div class="muted" style="font-size:12px">${esc(fmtDate(c.created_at))}${c.agency_note ? ` · ${esc(c.agency_note)}` : ''}${c.price_diff != null ? ` · ${esc(money(c.price_diff))}` : ''}</div>
      ${c.status === 'quoted' ? '' : `<label class="f">${esc(t('chNote'))}<textarea rows="2" maxlength="1000" data-note></textarea></label>
      ${c.status === 'open' ? `<label class="f">${esc(t('chDiff'))}<input type="number" step="0.001" dir="ltr" data-diff></label>` : ''}
      <div class="row" style="gap:8px;flex-wrap:wrap">
        ${c.status === 'open' ? `<button class="btn small" type="button" data-act="quoted">${esc(t('chQuote'))}</button>` : ''}
        ${c.status === 'accepted' || (c.status === 'open' && c.kind === 'cancel') ? `<button class="btn small" type="button" data-act="done">${esc(t('chDoneBtn'))}</button>` : ''}
        ${c.status === 'open' ? `<button class="btn ghost small" type="button" data-act="rejected">${esc(t('chReject'))}</button>` : ''}</div>`}
    </div>`).join('');
    return `<h2 style="margin:18px 0 8px">${esc(t('chTitle'))}</h2><p class="muted" style="margin:0 0 8px">${esc(t('chRule'))}</p>
      ${items || `<div class="card empty">${esc(t('chNone'))}</div>`}`;
  }
  function wireChanges() {
    document.querySelectorAll('[data-ch] [data-act]').forEach((b) => (b.onclick = async () => {
      const box = b.closest('[data-ch]');
      const note = box.querySelector('[data-note]')?.value.trim() || '';
      const diffEl = box.querySelector('[data-diff]');
      const diff = diffEl && diffEl.value.trim() !== '' ? Number(diffEl.value) : null;
      b.disabled = true;
      const { error } = await sb.rpc('agency_answer_change', { p_id: box.dataset.ch, p_status: b.dataset.act, p_note: note, p_price_diff: diff });
      if (error) { toast(t('chErr')); b.disabled = false; return; }
      toast(t('chSaved')); route();
    }));
  }
  return { confirmCell, wireConfirm, changesHtml, wireChanges };
}
