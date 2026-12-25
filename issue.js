// Booking issuance: after the traveler accepts (and pays), the agency enters the confirmed booking's details and
// attaches its confirmation files. Every field and file the request needs is required before it can issue.
// The traveler receives the details on a TheTouristPlus voucher; the agency's own files go to the admin only.
import { AIRLINES } from './airlines.js?v=1';

export function installIssue(ctx) {
  const { sb, state, t, esc, shell, toast, place, STR } = ctx;
  Object.assign(STR.ar, {
    erTitle: 'طلبات خدمات إضافية من المسافر', erNone: 'ما في طلبات خدمات إضافية.', erPrice: 'السعر الإجمالي (د.ك)', erNote: 'ملاحظة للمسافر (اختياري)',
    erQuote: 'أرسل السعر', erDecline: 'اعتذار', erConfirm: 'تأكيد الخدمة', erDetails: 'تفاصيل الخدمة المؤكدة (الوقت، المكان، رقم التأكيد…)', erProof: 'مستند تأكيد الخدمة وسعرها', erProofHint: 'إلزامي مثل باقي الحجوزات (PDF أو صورة، 10MB كحد أقصى). يبقى محفوظ عندنا للمطابقة، والمسافر توصله فاتورة باسم التطبيق.', erProofNeed: 'أرفق مستند تأكيد الخدمة وسعرها، واكتب التفاصيل.', erProofOpen: 'مستند التأكيد', erRate: 'المبلغ الثابت للمنصة على هذي الخدمة', erNoPromo: 'حسب شرائح الخدمات الإضافية في الملحق (1).',
    erHint: 'المسافر يقدر يطلب خدمات إضافية من مكتبكم لين تاريخ عودته. الطلب يوصل لكم بس، والتواصل يكون من خلال المنصة.',
    er_transfer: 'مواصلات', er_tour: 'جولة', er_night: 'ليلة إضافية', er_insurance: 'تأمين', er_visa: 'تأشيرة', er_other: 'خدمة أخرى',
    ers_requested: 'ينتظر سعركم', ers_quoted: 'أُرسل السعر', ers_accepted: 'وافق المسافر · بانتظار الدفع', ers_paid: 'مدفوع · أكّد الخدمة', ers_confirmed: 'مؤكدة',
    ers_declined: 'اعتذرتم', ers_rejected: 'رفضها المسافر', ers_cancelled: 'ألغاها المسافر', erSent: 'تم', erBad: 'تأكد من السعر والتفاصيل.',
    isTitle: 'إصدار الحجز', isBtn: 'إصدار الحجز', isView: 'تفاصيل الحجز',
    isSub: 'عبّ تفاصيل الحجز المؤكد وارفق ملفات التأكيد. كل الحقول والملفات مطلوبة قبل التأكيد. المسافر يستلم قسيمة باسم ذا تورست بلس بدون اسم المكتب، وملفاتك تروح لإدارة المنصة فقط.',
    isHotel: 'الفندق', isFlight: 'الطيران', isExtras: 'الخدمات الإضافية', isFiles: 'الملفات المرفقة',
    hName: 'اسم الفندق', hConf: 'رقم تأكيد الفندق', hRoom: 'نوع الغرفة وعددها', hIn: 'تاريخ الدخول', hOut: 'تاريخ الخروج', hBoard: 'الوجبات', hCancel: 'سياسة الإلغاء',
    b_ro: 'بدون وجبات', b_bb: 'شامل الإفطار', b_hb: 'إفطار وعشاء', b_fb: 'ثلاث وجبات', b_ai: 'شامل كلياً',
    c_ref: 'قابل للاسترداد', c_non: 'غير قابل للاسترداد',
    fPnr: 'رقم الحجز (PNR)', fOut: 'رحلة الذهاب', fRet: 'رحلة العودة', fAir: 'شركة الطيران', fCab: 'درجة المقعد', cab_economy: 'سياحية', cab_premium: 'سياحية مميزة', cab_business: 'رجال الأعمال', cab_first: 'الأولى', fNo: 'رقم الرحلة', fDate: 'التاريخ', fTime: 'وقت الإقلاع', fBag: 'الأمتعة', bChk: 'أمتعة الشحن (لا يُسمح بها داخل الطائرة)', bCab: 'حقيبة المقصورة (يُسمح بها مع المسافر داخل الطائرة)', bCnt: 'العدد لكل مسافر', bKg: 'الوزن المسموح للقطعة', bNone: 'بدون', bTotal: 'إجمالي وزن', bFare: 'نوع تذكرة الطيران (يعبّي الأوزان الرسمية للشركة)', bFareOther: 'غير ذلك (أعبّيها بنفسي)', bFareNote: 'الأوزان من الموقع الرسمي للشركة للوجهات خارج الأمريكتين وأفريقيا. تأكد منها على التذكرة.', kg: 'kg', fPax: 'اسم المسافر كما في الجواز', fTicket: 'رقم التذكرة',
    x_transfers: 'التوصيل (من وين لوين، التاريخ)', x_tours: 'الجولات (الأسماء والتواريخ)', x_visa: 'التأشيرة (النوع ورقمها)', x_insurance: 'تأمين السفر (الشركة ورقم الوثيقة)',
    k_hotel: 'تأكيد الفندق', k_ticket: 'التذاكر الإلكترونية', k_transfers: 'تأكيد التوصيل', k_tours: 'تأكيد الجولات', k_visa: 'التأشيرة', k_insurance: 'وثيقة التأمين', k_other: 'ملف آخر',
    isAttach: 'إرفاق ملف', isFileHint: 'PDF أو صورة، حتى 10 ميغا', isFileBad: 'نوع الملف لازم PDF أو صورة وحجمه أقل من 10 ميغا.', isUploaded: 'تم رفع الملف', isRemove: 'حذف', isOpen: 'فتح',
    isSave: 'حفظ', isSaved: 'تم الحفظ', isIssue: '✓ تأكيد الحجز وإرسال القسيمة للمسافر', isIssued: 'تم تأكيد الحجز وإرسال القسيمة للمسافر.',
    fEdit: 'تعديل الطيران', fEditSave: 'حفظ تعديل الطيران', fEditHint: 'إذا تغيّرت رحلة الطيران بعد التأكيد، عدّلها هنا. يوصل المسافر تنبيه في التطبيق وإيميل بالتفاصيل الجديدة.', fEditDone: 'تم حفظ التعديل، وتم إبلاغ المسافر بالتطبيق والإيميل.', fEditBad: 'أكمل بيانات الطيران (رقم الحجز ورحلة الذهاب) قبل الحفظ.', isMissing: 'باقي قبل التأكيد:', isReady: 'كل شي مكتمل، تقدر تأكد الحجز.', isDone: 'الحجز مؤكد', isRef: 'رقم الحجز',
    isNote: 'لا تكتب اسم مكتبك أو أرقامه في الحقول. الملفات المرفقة تراجعها إدارة المنصة ولا تظهر للمسافر.',
    tyTitle: 'رسالة شكر للمسافر بعد عودته', tyNote: 'رسالة الشكر', tyHint: 'تطلع للمسافر أول ما توصل طيارته الكويت، مع اسم مكتبكم التجاري، ومعاها طلب تقييم الخدمة. لازم تنكتب قبل تأكيد الحجز، وبعد التأكيد ما تنضاف ولا تنعدل، ولو ما كتبتوها يوصل للمسافر شكر من التطبيق بس بدون اسم مكتبكم. لا تكتب أرقام أو إيميلات أو روابط.', tyPh: 'مثال: حمدالله على السلامة، نتمنى رحلتكم كانت ممتعة ونتشرف بخدمتكم دائماً', tyArrive: 'وقت وصول رحلة العودة للكويت (بتوقيت الكويت)', tyBad: 'رسالة الشكر لازم تكون بين 5 و300 حرف وبدون أرقام أو إيميلات أو روابط.', tyArriveBad: 'وقت الوصول غير صحيح.', m_thanks: 'رسالة الشكر للمسافر',
    m_hotel: 'تفاصيل الفندق', m_file_hotel: 'ملف تأكيد الفندق', m_file_ticket: 'ملف التذاكر', m_flight_tickets: 'اسم ورقم التذكرة لكل مسافر',
  });
  Object.assign(STR.en, {
    erTitle: 'Extra service requests from the traveler', erNone: 'No extra service requests.', erPrice: 'Total price (KWD)', erNote: 'Note to the traveler (optional)',
    erQuote: 'Send price', erDecline: 'Decline', erConfirm: 'Confirm service', erDetails: 'Confirmed service details (time, place, confirmation number…)', erProof: 'Document confirming the service and its price', erProofHint: 'Required, like every booking (PDF or image, max 10MB). It stays on file with us for reconciliation; the traveler gets an invoice in the app\'s name.', erProofNeed: 'Attach the document confirming the service and its price, and write the details.', erProofOpen: 'Confirmation document', erRate: 'Platform fixed fee on this service', erNoPromo: 'Per the extra-services bands in Annex (1).',
    erHint: 'The traveler can request extra services from your agency until the return date. Requests reach you only; all contact goes through the platform.',
    er_transfer: 'Transfer', er_tour: 'Tour', er_night: 'Extra night', er_insurance: 'Insurance', er_visa: 'Visa', er_other: 'Other service',
    ers_requested: 'Awaiting your price', ers_quoted: 'Price sent', ers_accepted: 'Accepted · awaiting payment', ers_paid: 'Paid · confirm the service', ers_confirmed: 'Confirmed',
    ers_declined: 'Declined by you', ers_rejected: 'Rejected by traveler', ers_cancelled: 'Cancelled by traveler', erSent: 'Done', erBad: 'Check the price and details.',
    isTitle: 'Issue booking', isBtn: 'Issue booking', isView: 'Booking details',
    isSub: 'Enter the confirmed booking details and attach the confirmation files. Every field and file is required before confirming. The traveler gets a TheTouristPlus voucher without your agency name; your files go to the platform admin only.',
    isHotel: 'Hotel', isFlight: 'Flights', isExtras: 'Extra services', isFiles: 'Attached files',
    hName: 'Hotel name', hConf: 'Hotel confirmation number', hRoom: 'Room type and count', hIn: 'Check-in', hOut: 'Check-out', hBoard: 'Meals', hCancel: 'Cancellation policy',
    b_ro: 'Room only', b_bb: 'Breakfast', b_hb: 'Half board', b_fb: 'Full board', b_ai: 'All inclusive',
    c_ref: 'Refundable', c_non: 'Non-refundable',
    fPnr: 'Booking reference (PNR)', fOut: 'Outbound flight', fRet: 'Return flight', fAir: 'Airline', fCab: 'Cabin', cab_economy: 'Economy', cab_premium: 'Premium Economy', cab_business: 'Business', cab_first: 'First', fNo: 'Flight number', fDate: 'Date', fTime: 'Departure time', fBag: 'Baggage', bChk: 'Checked baggage (not allowed in the cabin)', bCab: 'Cabin bag (allowed on board with the traveler)', bCnt: 'Pieces per traveler', bKg: 'Allowed weight per piece', bNone: 'None', bTotal: 'Total weight', bFare: 'Fare type (fills the airline\'s official allowance)', bFareOther: 'Other (I\'ll fill it in)', bFareNote: 'Allowances from the airline\'s official site, for routes outside the Americas and Africa. Check them on the ticket.', kg: 'kg', fPax: 'Passenger name as in passport', fTicket: 'Ticket number',
    x_transfers: 'Transfers (from, to, date)', x_tours: 'Tours (names and dates)', x_visa: 'Visa (type and number)', x_insurance: 'Travel insurance (company and policy number)',
    k_hotel: 'Hotel confirmation', k_ticket: 'E-tickets', k_transfers: 'Transfer confirmation', k_tours: 'Tour confirmation', k_visa: 'Visa', k_insurance: 'Insurance policy', k_other: 'Other file',
    isAttach: 'Attach file', isFileHint: 'PDF or image, up to 10 MB', isFileBad: 'The file must be a PDF or image under 10 MB.', isUploaded: 'File uploaded', isRemove: 'Remove', isOpen: 'Open',
    isSave: 'Save', isSaved: 'Saved', isIssue: '✓ Confirm booking and send the voucher', isIssued: 'Booking confirmed and voucher sent to the traveler.',
    fEdit: 'Edit flight', fEditSave: 'Save flight change', fEditHint: 'If the flight changes after confirmation, update it here. The traveler gets an app notification and an e-mail with the new details.', fEditDone: 'Change saved; the traveler was notified in the app and by e-mail.', fEditBad: 'Complete the flight details (booking ref and outbound flight) before saving.', isMissing: 'Still missing:', isReady: 'Everything is complete. You can confirm the booking.', isDone: 'Booking confirmed', isRef: 'Booking ref',
    isNote: 'Do not write your agency name or numbers in the fields. Attached files are reviewed by the platform and never shown to the traveler.',
    tyTitle: 'Thank-you message after the trip', tyNote: 'Thank-you message', tyHint: 'Shown to the traveler as soon as their flight lands in Kuwait, with your agency trade name, together with a rating request. It must be written before confirming; it cannot be added or changed afterwards. Without it, the traveler gets a thank-you from the app only, without your agency name. No numbers, e-mails or links.', tyPh: 'e.g. Welcome back! We hope you enjoyed your trip and look forward to serving you again.', tyArrive: 'Return flight arrival in Kuwait (Kuwait time)', tyBad: 'The thank-you message must be 5–300 characters with no numbers, e-mails or links.', tyArriveBad: 'The arrival time is not valid.', m_thanks: 'Thank-you message to the traveler',
    m_hotel: 'Hotel details', m_file_hotel: 'Hotel confirmation file', m_file_ticket: 'Ticket file', m_flight_tickets: 'Name and ticket number for each passenger',
  });
  const BOARDS = ['ro', 'bb', 'hb', 'fb', 'ai'];
  const EXTRA = ['transfers', 'tours', 'visa', 'insurance'];
  const MIME = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  const H_KEYS = { name: 'hName', confirmation: 'hConf', room: 'hRoom', check_in: 'hIn', check_out: 'hOut', board: 'hBoard', cancel: 'hCancel' };
  const F_KEYS = { pnr: 'fPnr', out: 'fOut', ret: 'fRet', baggage: 'fBag', arrival: 'tyArrive' };
  const missLabel = (m) => {
    let x = m.match(/^hotel(\d+)\.(\w+)$/);
    if (x) return `${t('isHotel')} ${x[1]}: ${t(H_KEYS[x[2]] || x[2])}`;
    x = m.match(/^flight\.(\w+)$/);
    if (x) return x[1] === 'tickets' ? t('m_flight_tickets') : t(F_KEYS[x[1]] || x[1]);
    x = m.match(/^extra\.(\w+)$/);
    if (x) return t('x_' + x[1]);
    x = m.match(/^file\.(\w+)$/);
    if (x) return t('k_' + x[1]);
    return m === 'hotel' ? t('m_hotel') : m === 'thanks' ? t('m_thanks') : m;
  };
  const input = (name, label, value, opts = {}) => `<label class="f">${esc(label)}${opts.req === false ? '' : ' *'}<input name="${esc(name)}" ${opts.type ? `type="${opts.type}"` : ''} ${opts.ltr ? 'dir="ltr"' : ''} maxlength="${opts.max || 160}" value="${esc(value || '')}" ${opts.ro ? 'disabled' : ''}></label>`;
  // Flight leg: number typed, date and time picked. Stored as "NO · YYYY-MM-DD · HH:MM" so the app and voucher keep working.
  // Flight leg: airline picked, number typed, date and time picked.
  // Stored as "Kuwait Airways (KU) · KU117 · 2026-12-10 · 08:30 · business" (older rows: "KU117 · date · time").
  const airOpts = (v) => `<option value=""></option>${AIRLINES.map(([c, en, ar]) => { const val = `${en} (${c})`; return `<option value="${esc(val)}" ${v === val ? 'selected' : ''}>${esc(document.documentElement.lang === 'ar' ? ar : en)} (${c})</option>`; }).join('')}`;
  const leg = (key, label, value, defDate, ro, defCab = '') => {
    const p = String(value || '').split(' · ');
    const [air, no, d, tm, cab] = p.length === 5 ? p : p.length === 3 ? ['', ...p, ''] : ['', value || '', '', '', ''];
    return `<fieldset class="f" style="border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0;grid-column:1/-1"><legend style="font-weight:700;padding:0 4px">${esc(label)} *</legend>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px"><label class="f">${esc(t('fAir'))} *<select name="${key}_air" data-air="${key}" ${ro ? 'disabled' : ''}>${airOpts(air)}</select></label>${input(key + '_no', t('fNo'), no, { ltr: true, max: 12, ro })}${input(key + '_date', t('fDate'), d || defDate || '', { type: 'date', ro })}${input(key + '_time', t('fTime'), tm, { type: 'time', ro })}<label class="f">${esc(t('fCab'))} *<select name="${key}_cab" ${ro ? 'disabled' : ''}><option value=""></option>${['economy', 'premium', 'business', 'first'].map((c) => `<option value="${c}" ${(cab || defCab) === c ? 'selected' : ''}>${esc(t('cab_' + c))}</option>`).join('')}</select></label></div></fieldset>`;
  };
  // Baggage: picked, not typed. Stored as "شحن: 2 × 23 kg · مقصورة: 1 × 7 kg" (count 0 → "بدون", count T → "إجمالي 30 kg" for weight-concept fares).
  const BAG = { chk: { cnt: [0, 1, 2, 3, 4, 'T'], kg: [15, 20, 23, 25, 30, 32, 35, 40, 46, 50, 60] }, cab: { cnt: [0, 1, 2, 'T'], kg: [5, 7, 8, 10, 11, 12, 14, 15] } };
  // Official free allowances per airline, cabin and fare type (weight-concept routes, i.e. not to/from the Americas or Africa).
  // [label, checked count, checked kg, cabin count, cabin kg]. Sources: each airline's own baggage / fare-family page (checked Dec 2026).
  const FARES = {
    KU: { economy: [['Economy Zero Bag', 0, '', 1, 7], ['Economy Saver', 1, 32, 1, 7], ['Economy', 2, 23, 1, 7]], business: [['Business', 2, 32, 1, 11]], first: [['First / Royal', 3, 32, 1, 11]] },
    EK: { economy: [['Economy Special', 'T', 20, 1, 7], ['Economy Saver', 'T', 25, 1, 7], ['Economy Flex', 'T', 30, 1, 7], ['Economy Flex Plus', 'T', 35, 1, 7]], premium: [['Premium Economy', 'T', 35, 1, 7]], business: [['Business', 'T', 40, 2, 7]], first: [['First', 'T', 50, 2, 7]] },
    QR: { economy: [['Economy Lite', 'T', 20, 1, 7], ['Economy Classic', 'T', 25, 1, 7], ['Economy Convenience', 'T', 30, 1, 7], ['Economy Comfort', 'T', 35, 1, 7]], business: [['Business', 'T', 40, 'T', 15]], first: [['First Elite', 'T', 50, 'T', 15]] },
    EY: { economy: [['Economy Basic', 0, '', 1, 7], ['Economy Value', 'T', 25, 1, 7], ['Economy Comfort', 'T', 30, 1, 7], ['Economy Deluxe', 'T', 40, 1, 7]] },
    J9: { economy: [['Economy Light', 0, '', 1, 7], ['Economy Value', 1, 20, 1, 7], ['Economy Extra', 'T', 30, 1, 7]], business: [['Business', 'T', 60, 'T', 15]] },
    SV: { economy: [['Guest Saver', 0, '', 1, 7], ['Guest Flex', 2, 23, 1, 7]], business: [['Business Semi Flex / Flex', 2, 32, 2, 7]], first: [['First Flex', 2, 32, 2, 7]] },
  };
  const parseBag = (v) => {
    const one = (word) => { const m = String(v || '').match(new RegExp(word + ':\\s*(?:(\\d+)\\s*×\\s*(\\d+)|(بدون)|إجمالي\\s*(\\d+))')); return m ? (m[3] ? { cnt: '0', kg: '' } : m[4] ? { cnt: 'T', kg: m[4] } : { cnt: m[1], kg: m[2] }) : { cnt: '', kg: '' }; };
    return { chk: one('شحن'), cab: one('مقصورة') };
  };
  const opts = (list, v, unit) => `<option value=""></option>${list.map((n) => `<option value="${n}" ${String(v) === String(n) ? 'selected' : ''}>${n === 0 && !unit ? esc(t('bNone')) : n === 'T' ? esc(t('bTotal')) : n}${unit ? ' ' + esc(t('kg')) : ''}</option>`).join('')}`;
  const bagFields = (value, ro) => {
    const b = parseBag(value);
    const box = (k, label) => `<fieldset class="f" style="border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin:0;grid-column:1/-1"><legend style="font-weight:700;padding:0 4px">${esc(label)} *</legend>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px"><label class="f">${esc(t('bCnt'))} *<select name="bag_${k}_cnt" ${ro ? 'disabled' : ''}>${opts(BAG[k].cnt, b[k].cnt)}</select></label><label class="f">${esc(t('bKg'))} *<select name="bag_${k}_kg" ${ro ? 'disabled' : ''}>${opts(BAG[k].kg, b[k].kg, true)}</select></label></div></fieldset>`;
    return `<label class="f" id="bag-fare-wrap" style="grid-column:1/-1" hidden>${esc(t('bFare'))}<select id="bag-fare" ${ro ? 'disabled' : ''}></select><span class="muted" style="font-size:12px">${esc(t('bFareNote'))}</span></label>` + box('chk', t('bChk')) + box('cab', t('bCab'));
  };
  const select = (name, label, value, list, prefix, ro) => `<label class="f">${esc(label)} *<select name="${esc(name)}" ${ro ? 'disabled' : ''}><option value=""></option>${list.map((v) => `<option value="${v}" ${value === v ? 'selected' : ''}>${esc(t(prefix + v))}</option>`).join('')}</select></label>`;

  async function viewIssue(offerId) {
    const admin = state.profile?.role === 'admin';
    // One RPC for agency and admin: the admin can't read offers directly.
    const { data: o, error } = await sb.rpc('booking_context', { p_offer: offerId });
    if (error || !o) return shell(admin ? 'allbookings' : 'bookings', `<p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const [{ data: b, error: e1 }, { data: files, error: e2 }, { data: miss, error: e3 }, { data: xr }] = await Promise.all([
      sb.from('bookings').select('*').eq('offer_id', offerId).maybeSingle(),
      sb.from('booking_files').select('*').eq('offer_id', offerId).order('created_at'),
      sb.rpc('booking_missing', { p_offer: offerId }),
      sb.from('extra_requests').select('*').eq('offer_id', offerId).order('created_at', { ascending: false }),
    ]);
    // Without these the form would look empty / not issued and could be saved over the real details.
    if (e1 || e2 || e3) return shell(admin ? 'allbookings' : 'bookings', `<p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const r = o.rfq || {};
    const sv = r.services || [];
    const issued = !!b?.issued_at;
    const ro = issued || admin;
    const pax = (r.adults || 0) + (r.children || 0);
    const cities = Array.isArray(r.cities) && r.cities.length ? r.cities.map((c) => c.city || c.name || c) : [r.destination];
    const hotels = (b?.hotels?.length ? b.hotels : cities.map(() => ({})));
    const fl = b?.flight || {};
    const tickets = Array.from({ length: pax }, (_, i) => (fl.tickets || [])[i] || {});
    const ex = b?.extras || {};
    const hotelBlock = sv.includes('hotel') ? `<section class="card" style="display:grid;gap:10px"><h2 style="margin:0">${esc(t('isHotel'))}</h2>
      ${hotels.map((h, i) => `<div data-hotel="${i}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">
        ${cities.length > 1 ? `<b style="grid-column:1/-1">${esc(place(cities[i] || ''))}</b>` : ''}
        ${input('name', t('hName'), h.name || (i === 0 ? o.hotel : ''), { ro })}${input('confirmation', t('hConf'), h.confirmation, { ltr: true, ro })}${input('room', t('hRoom'), h.room, { ro })}
        ${input('check_in', t('hIn'), h.check_in || (i === 0 ? r.depart : ''), { type: 'date', ro })}${input('check_out', t('hOut'), h.check_out || (i === hotels.length - 1 ? r.ret : ''), { type: 'date', ro })}
        ${select('board', t('hBoard'), h.board, BOARDS, 'b_', ro)}${select('cancel', t('hCancel'), h.cancel, ['ref', 'non'], 'c_', ro)}</div>`).join('<hr style="border:0;border-top:1px solid var(--line,#e2e8f0)">')}</section>` : '';
    const flightBlock = sv.includes('flights') ? `<section class="card" style="display:grid;gap:10px" id="is-flight"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><h2 style="margin:0">${esc(t('isFlight'))}</h2>${issued && !admin ? `<button type="button" class="btn ghost small" id="is-fedit">✏️ ${esc(t('fEdit'))}</button>` : ''}</div>
      ${issued && !admin ? `<p class="muted" style="margin:0;font-size:13px">${esc(t('fEditHint'))}</p>` : ''}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">${input('pnr', t('fPnr'), fl.pnr, { ltr: true, max: 20, ro })}${leg('out', t('fOut'), fl.out, r.depart, ro, r.cabin || '')}${r.ret ? leg('ret', t('fRet'), fl.ret, r.ret, ro, r.cabin || '') : ''}${bagFields(fl.baggage, ro)}</div>
      <div style="display:grid;gap:6px">${tickets.map((tk, i) => `<div data-ticket="${i}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">${input('name', `${t('fPax')} ${i + 1}`, tk.name, { ltr: true, ro })}${input('number', `${t('fTicket')} ${i + 1}`, tk.number, { ltr: true, max: 30, ro })}</div>`).join('')}</div></section>` : '';
    // Thank-you message (required before confirming) + return arrival time in Kuwait when there is a return flight.
    const needArr = sv.includes('flights') && !!r.ret;
    const arrVal = b?.ret_arrival_at ? new Date(new Date(b.ret_arrival_at).getTime() + 3 * 3600_000).toISOString().slice(0, 16) : '';
    const thanksBlock = `<section class="card" style="display:grid;gap:10px" id="is-thanks"><h2 style="margin:0">${esc(t('tyTitle'))}</h2>
      <p class="muted" style="margin:0;font-size:13px">${esc(t('tyHint'))}</p>
      <label class="f">${esc(t('tyNote'))}<textarea name="thanks_note" maxlength="300" rows="2" placeholder="${esc(t('tyPh'))}" ${ro ? 'disabled' : ''}>${esc(b?.thanks_note || '')}</textarea></label>
      ${needArr ? `<label class="f">${esc(t('tyArrive'))} *<input name="ret_arrival" type="datetime-local" dir="ltr" value="${esc(arrVal)}" ${ro ? 'disabled' : ''}></label>` : ''}</section>`;
    const extras = EXTRA.filter((k) => sv.includes(k));
    const extraBlock = extras.length ? `<section class="card" style="display:grid;gap:10px" id="is-extras"><h2 style="margin:0">${esc(t('isExtras'))}</h2>
      ${extras.map((k) => `<label class="f">${esc(t('x_' + k))} *<textarea name="${k}" maxlength="500" rows="2" ${ro ? 'disabled' : ''}>${esc(ex[k] || '')}</textarea></label>`).join('')}</section>` : '';
    const kinds = [...(sv.includes('hotel') ? ['hotel'] : []), ...(sv.includes('flights') ? ['ticket'] : []), ...extras, 'other'];
    const fileList = (files || []).map((f) => `<li class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><span>${esc(t('k_' + f.kind))} · ${esc(f.name)}${f.size ? ` · ${Math.round(f.size / 1024)} KB` : ''}</span><span class="row" style="gap:6px">
      <button type="button" class="btn ghost small" data-open="${esc(f.path)}">${esc(t('isOpen'))}</button>${ro ? '' : `<button type="button" class="btn ghost small" data-rm="${esc(f.id)}" data-path="${esc(f.path)}">${esc(t('isRemove'))}</button>`}</span></li>`).join('');
    const missing = Array.isArray(miss) ? miss : [];
    shell(admin ? 'allbookings' : 'bookings', `<div class="top"><div><h1>${esc(issued ? t('isView') : t('isTitle'))}</h1>
      <p class="muted" style="margin:4px 0 0">${esc(place(r.destination || ''))} · <span dir="ltr">${esc(r.depart || '')} → ${esc(r.ret || '')}</span> · ${pax}</p></div>
      ${issued ? `<span class="badge good">${esc(t('isDone'))} · ${esc(t('isRef'))} <span dir="ltr">${esc(b.ref)}</span></span>` : ''}</div>
      ${ro ? '' : `<p class="notice">${esc(t('isSub'))}</p>`}
      <form id="is-form" style="display:grid;gap:14px">${hotelBlock}${flightBlock}${extraBlock}${thanksBlock}</form>
      <section class="card" style="display:grid;gap:10px;margin-top:14px"><h2 style="margin:0">${esc(t('isFiles'))}</h2>
        ${fileList ? `<ul style="list-style:none;margin:0;padding:0;display:grid;gap:6px">${fileList}</ul>` : ''}
        ${ro ? '' : `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end"><label class="f">${esc(t('isAttach'))}<select id="is-kind">${kinds.map((k) => `<option value="${k}">${esc(t('k_' + k))}</option>`).join('')}</select></label>
          <input id="is-file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp"><span class="muted" style="font-size:12px">${esc(t('isFileHint'))}</span></div>`}
      </section>
      ${issued ? `<section class="card" style="display:grid;gap:10px;margin-top:14px"><h2 style="margin:0">${esc(t('erTitle'))}</h2><p class="muted" style="margin:0;font-size:13px">${esc(t('erHint'))}</p>
        ${(xr || []).length ? (xr || []).map((x) => `<div style="border:1px solid var(--line);border-radius:12px;padding:10px;display:grid;gap:8px" data-xr="${esc(x.id)}">
          <div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(t('er_' + x.kind))}</b><span class="badge">${esc(t('ers_' + x.status))}</span></div>
          <div style="white-space:pre-wrap">${esc(x.details)}</div>
          ${x.price ? `<div><b dir="ltr">${esc(Number(x.price).toFixed(3))} KWD</b>${x.agency_note ? ` · ${esc(x.agency_note)}` : ''}</div>` : ''}
          ${x.commission_rate != null && x.price ? `<div class="muted" style="font-size:13px">${esc(t('erRate'))}: <b dir="ltr">${esc((Number(x.price) * Number(x.commission_rate) / 100).toFixed(3))} KWD</b> · ${esc(t('erNoPromo'))}</div>` : ''}
          ${x.confirm_details ? `<div class="notice good" style="margin:0;white-space:pre-wrap">${esc(x.confirm_details)}</div>` : ''}
          ${x.proof_path ? `<div><button type="button" class="btn ghost small" data-open="${esc(x.proof_path)}">📎 ${esc(t('erProofOpen'))}: ${esc(x.proof_name || '')}</button></div>` : ''}
          ${admin ? '' : ['requested', 'quoted'].includes(x.status) ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;align-items:end">
            <label class="f">${esc(t('erPrice'))}<input name="xr_price" type="text" inputmode="decimal" dir="ltr" value="${x.price ? esc(x.price) : ''}"></label>
            <label class="f">${esc(t('erNote'))}<input name="xr_note" maxlength="300" value="${esc(x.agency_note || '')}"></label></div>
            <div class="row" style="gap:8px;justify-content:flex-end"><button type="button" class="btn ghost small" data-xr-decline>${esc(t('erDecline'))}</button><button type="button" class="btn small" data-xr-quote>${esc(t('erQuote'))}</button></div>`
          : x.status === 'paid' ? `<label class="f">${esc(t('erDetails'))}<textarea name="xr_details" rows="3" maxlength="2000"></textarea></label><label class="f">${esc(t('erProof'))} *<input name="xr_proof" type="file" accept="application/pdf,image/jpeg,image/png"><small class="muted">${esc(t('erProofHint'))}</small></label><div class="row" style="justify-content:flex-end"><button type="button" class="btn small" data-xr-confirm>${esc(t('erConfirm'))}</button></div>` : ''}
        </div>`).join('') : `<p class="muted" style="margin:0">${esc(t('erNone'))}</p>`}</section>` : ''}
      ${ro ? '' : `<p class="muted" style="font-size:13px">${esc(t('isNote'))}</p>
      <div id="is-miss">${missing.length ? `<p class="notice bad" style="margin:0"><b>${esc(t('isMissing'))}</b> ${missing.map((m) => esc(missLabel(m))).join('، ')}</p>` : `<p class="notice good" style="margin:0">${esc(t('isReady'))}</p>`}</div>
      <div class="row" style="gap:8px;justify-content:flex-end;margin-top:12px"><button type="button" class="btn ghost" id="is-save">${esc(t('isSave'))}</button><button type="button" class="btn" id="is-issue">${esc(t('isIssue'))}</button></div>`}`);

    document.querySelectorAll('[data-open]').forEach((btn) => (btn.onclick = async () => {
      const { data: s, error: er } = await sb.storage.from('booking-docs').createSignedUrl(btn.dataset.open, 120);
      if (er || !s?.signedUrl) return toast(t('errGeneric'));
      window.open(s.signedUrl, '_blank', 'noopener');
    }));
    // Extra service requests: price, decline, confirm after payment.
    const num = (v) => Number(String(v || '').replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[٫,]/g, '.').replace(/[^0-9.]/g, ''));
    document.querySelectorAll('[data-xr]').forEach((box) => {
      const id = box.dataset.xr, v = (n) => box.querySelector(`[name="${n}"]`)?.value || '';
      const run = async (fn, args) => { const { error: er } = await sb.rpc(fn, args); if (er) return toast(/bad_price|missing_details/.test(er.message) ? t('erBad') : t('errGeneric')); toast(t('erSent')); viewIssue(offerId); };
      box.querySelector('[data-xr-quote]')?.addEventListener('click', () => { const pr = num(v('xr_price')); if (!(pr > 0)) return toast(t('erBad')); run('agency_quote_extra', { p_id: id, p_price: pr, p_note: v('xr_note') }); });
      box.querySelector('[data-xr-decline]')?.addEventListener('click', () => run('agency_decline_extra', { p_id: id, p_note: v('xr_note') }));
      box.querySelector('[data-xr-confirm]')?.addEventListener('click', async () => {
        if (v('xr_details').trim().length < 3) return toast(t('erBad'));
        const f = box.querySelector('[name="xr_proof"]')?.files?.[0];
        if (!f) return toast(t('erProofNeed'));
        if (!MIME.includes(f.type) || f.size > 10 * 1024 * 1024) return toast(t('isFileBad'));
        const safe = f.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-80) || 'file';
        const path = `${o.agency_id}/${offerId}/extra-${id}-${crypto.randomUUID()}-${safe}`;
        const { error: up } = await sb.storage.from('booking-docs').upload(path, f, { contentType: f.type, upsert: false });
        if (up) return toast(t('errGeneric'));
        const { error: er } = await sb.rpc('agency_confirm_extra', { p_id: id, p_details: v('xr_details'), p_proof_path: path, p_proof_name: f.name.slice(0, 200) });
        if (er) { await sb.storage.from('booking-docs').remove([path]); return toast(/missing_details|missing_proof/.test(er.message) ? t('erProofNeed') : t('errGeneric')); }
        toast(t('erSent')); viewIssue(offerId);
      });
    });
    // An issued booking is read-only, except that the agency can update the flight (the traveler is told by app notification and e-mail).
    const canEditFlight = issued && !admin && !!document.getElementById('is-flight');
    if (ro && !canEditFlight) return;
    document.querySelectorAll('[data-air]').forEach((sel) => sel.addEventListener('change', () => {
      const no = document.querySelector(`[name="${sel.dataset.air}_no"]`);
      const code = (sel.value.match(/\(([A-Z0-9]{2})\)$/) || [])[1];
      if (no && code && !no.value.trim()) { no.value = code; no.focus(); }
    }));
    // Fare type → official allowance of the outbound airline and cabin.
    const fareSel = document.getElementById('bag-fare');
    const fareList = () => {
      const code = (String(document.querySelector('[name="out_air"]')?.value || '').match(/\(([A-Z0-9]{2})\)$/) || [])[1];
      return (FARES[code] || {})[document.querySelector('[name="out_cab"]')?.value || ''] || [];
    };
    const refreshFares = () => {
      if (!fareSel) return;
      const list = fareList();
      document.getElementById('bag-fare-wrap').hidden = !list.length;
      fareSel.innerHTML = `<option value=""></option>${list.map((f, i) => `<option value="${i}">${esc(f[0])}</option>`).join('')}<option value="x">${esc(t('bFareOther'))}</option>`;
    };
    const setSel = (n, v) => { const el = document.querySelector(`[name="${n}"]`); if (el) el.value = String(v); };
    if (fareSel) fareSel.onchange = () => {
      const f = fareList()[Number(fareSel.value)];
      if (!f || fareSel.value === '' || fareSel.value === 'x') return;
      setSel('bag_chk_cnt', f[1]); setSel('bag_chk_kg', f[2]); setSel('bag_cab_cnt', f[3]); setSel('bag_cab_kg', f[4]);
    };
    ['out_air', 'out_cab'].forEach((n) => document.querySelector(`[name="${n}"]`)?.addEventListener('change', refreshFares));
    refreshFares();

    const collect = () => {
      const val = (el, n) => String(el.querySelector(`[name="${n}"]`)?.value || '').trim();
      const hs = [...document.querySelectorAll('[data-hotel]')].map((el, i) => ({ city: cities[i] || '', name: val(el, 'name'), confirmation: val(el, 'confirmation'), room: val(el, 'room'), check_in: val(el, 'check_in'), check_out: val(el, 'check_out'), board: val(el, 'board'), cancel: val(el, 'cancel') }));
      const fe = document.getElementById('is-flight');
      const legVal = (k) => { const a = [val(fe, k + '_air'), val(fe, k + '_no').toUpperCase(), val(fe, k + '_date'), val(fe, k + '_time'), val(fe, k + '_cab')]; return a.every(Boolean) ? a.join(' · ') : ''; };
      const bagVal = () => {
        const one = (k, word) => { const c = val(fe, `bag_${k}_cnt`), w = val(fe, `bag_${k}_kg`); if (c === '0') return `${word}: بدون`; if (c === 'T') return w ? `${word}: إجمالي ${w} kg` : ''; return c && w ? `${word}: ${c} × ${w} kg` : ''; };
        const a = one('chk', 'شحن'), b = one('cab', 'مقصورة');
        return a && b ? `${a} · ${b}` : '';
      };
      // Machine-readable legs (IATA airline code + flight number + local date/time) so a flight-status service can track them.
      const legObj = (k) => { const air = val(fe, k + '_air'), no = val(fe, k + '_no').toUpperCase().replace(/\s+/g, '').replace(new RegExp('^' + air), ''), d = val(fe, k + '_date');
        return air && no && d ? { dir: k, carrier: air, number: no, flight: air + no, date: d, time: val(fe, k + '_time') } : null; };
      const legs = fe ? ['out', 'ret'].map(legObj).filter(Boolean) : [];
      const flight = fe ? { pnr: val(fe, 'pnr'), out: legVal('out'), ret: legVal('ret'), legs, baggage: bagVal(), tickets: [...fe.querySelectorAll('[data-ticket]')].map((el) => ({ name: val(el, 'name'), number: val(el, 'number') })) } : null;
      const xe = document.getElementById('is-extras');
      const extrasOut = {};
      if (xe) extras.forEach((k) => { extrasOut[k] = val(xe, k); });
      return { p_offer: offerId, p_hotels: hs, p_flight: flight, p_extras: extrasOut };
    };
    const save = async () => {
      const { error: er } = await sb.rpc('agency_save_booking', collect());
      if (er) { toast(t('errGeneric')); return false; }
      // Thank-you message and return arrival (Kuwait time, UTC+3) are kept on the booking for the "welcome back" message.
      const note = String(document.querySelector('[name="thanks_note"]')?.value || '').trim();
      const arr = String(document.querySelector('[name="ret_arrival"]')?.value || '').trim();
      const { error: e2 } = await sb.rpc('agency_set_trip_thanks', { p_offer: offerId, p_note: note, p_arrival: arr ? `${arr}:00+03:00` : null });
      if (e2) { toast(/contact_in_note|bad_note/.test(e2.message) ? t('tyBad') : /bad_arrival/.test(e2.message) ? t('tyArriveBad') : t('errGeneric')); return false; }
      return true;
    };
    const fedit = document.getElementById('is-fedit');
    if (fedit) fedit.onclick = async () => {
      const fe = document.getElementById('is-flight');
      if (!fedit.dataset.on) {
        fe.querySelectorAll('input,select').forEach((el) => { el.disabled = false; el.readOnly = false; });
        fedit.dataset.on = '1'; fedit.textContent = t('fEditSave'); fedit.classList.remove('ghost'); return;
      }
      fedit.disabled = true;
      const { error: er } = await sb.rpc('agency_update_flight', { p_offer: offerId, p_flight: collect().p_flight });
      if (er) { fedit.disabled = false; return toast(/incomplete/.test(er.message) ? t('fEditBad') : t('errGeneric')); }
      toast(t('fEditDone')); viewIssue(offerId);
    };
    if (document.getElementById('is-save')) document.getElementById('is-save').onclick = async () => { if (await save()) { toast(t('isSaved')); viewIssue(offerId); } };
    if (document.getElementById('is-issue')) document.getElementById('is-issue').onclick = async (e) => {
      e.target.disabled = true;
      if (!(await save())) { e.target.disabled = false; return; }
      const { error: er } = await sb.rpc('agency_issue_booking', { p_offer: offerId });
      if (er) { toast(t('errGeneric')); return viewIssue(offerId); }
      toast(t('isIssued')); viewIssue(offerId);
    };
    if (document.getElementById('is-file')) document.getElementById('is-file').onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (!MIME.includes(f.type) || f.size > 10 * 1024 * 1024) { e.target.value = ''; return toast(t('isFileBad')); }
      if (!(await save())) return;
      const kind = document.getElementById('is-kind').value;
      const safe = f.name.replace(/[^A-Za-z0-9._-]+/g, '_').slice(-80) || 'file';
      const path = `${o.agency_id}/${offerId}/${crypto.randomUUID()}-${safe}`;
      const { error: up } = await sb.storage.from('booking-docs').upload(path, f, { contentType: f.type, upsert: false });
      if (up) return toast(t('errGeneric'));
      const { error: ins } = await sb.from('booking_files').insert({ offer_id: offerId, agency_id: o.agency_id, kind, path, name: f.name.slice(0, 200), size: f.size });
      if (ins) { await sb.storage.from('booking-docs').remove([path]); return toast(t('errGeneric')); }
      toast(t('isUploaded')); viewIssue(offerId);
    };
    document.querySelectorAll('[data-rm]').forEach((btn) => (btn.onclick = async () => {
      const { error: er } = await sb.from('booking_files').delete().eq('id', btn.dataset.rm);
      if (er) return toast(t('errGeneric'));
      await sb.storage.from('booking-docs').remove([btn.dataset.path]);
      viewIssue(offerId);
    }));
  }
  return { viewIssue };
}
