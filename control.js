// Admin control panel: KPIs, system health, payment security alerts, editable platform settings, quick links.
export function installControl(ctx) {
  const { sb, state, t, esc, money, fmtDate, shell, toast, STR, fallback } = ctx;
  Object.assign(STR.ar, {
    wTitle: 'المحفظة والليالي المجانية', wOn: 'تفعيل برنامج الليلة المجانية', wNights: 'عدد الليالي المطلوبة لكل فئة', wDays: 'صلاحية الليلة (يوم)', wShare: 'أقصى تمويل: % من عمولة المنصة',
    wWeekend: 'منع الاستخدام إذا آخر ليلة جمعة أو سبت', wHolidays: 'منع الاستخدام في العطل الرسمية', wHolList: 'العطل الرسمية', wHolFrom: 'من', wHolTo: 'إلى', wHolName: 'اسم العطلة', wHolAdd: 'إضافة', wHolSave: 'حفظ التعديل', wHolDel: 'حذف', wHolEdit: 'تعديل', wHolDays: 'الأيام', wHolCount: '{n} عطلة', wHolNext: 'القادمة: {x}', wHolNone: 'ما فيه عطل مضافة', wHolBad: 'اختر تاريخ البداية والنهاية (النهاية بعد البداية)',
    wNote: 'الليلة المجانية = الليلة التالية بعد العدد المطلوب (مثلاً 12 مدفوعة والـ13 مجانية)، بنفس فئة الفندق. نسبة التمويل تحدد أقصى قيمة لليلة من عمولة المنصة على حجوزات الاستحقاق والاستخدام، والليالي الممنوحة يدوياً بدون حد.',
    wGrant: 'منح ليلة لعميل', wEmail: 'إيميل العميل', wTier: 'الفئة', wT5: '5 نجوم', wT4: '4 نجوم', wValid: 'الصلاحية (يوم)', wMemo: 'ملاحظة (اختياري)', wGive: 'منح الليلة',
    wCols: ['العميل', 'الفئة', 'الحالة', 'النوع', 'تنتهي في', ''], wManual: 'يدوية', wAuto: 'مكتسبة', wSaveDate: 'حفظ التاريخ', wRevoke: 'إلغاء', wNone: 'ما في ليالي مجانية لين الحين.',
    w_available: 'متاحة', w_used: 'مستخدمة', w_expired: 'منتهية', wDone: 'تم', wAskRevoke: 'تلغي هذه الليلة المجانية؟',
    e_no_user: 'ما لقينا عميل بهذا الإيميل.', e_has_night: 'العميل عنده ليلة متاحة في هذه الفئة.', e_bad_input: 'البيانات غير صحيحة.', e_bad_nights: 'عدد الليالي لازم بين 1 و60.', e_bad_days: 'الصلاحية لازم بين 1 و1095 يوم.', e_bad_holidays: 'قائمة العطل غير صحيحة.',
    cpTitle: 'لوحة التحكم', cpSub: 'كل أرقام التطبيق وصحة النظام والأمان والإعدادات في مكان واحد.', cpRefresh: '🔄 تحديث',
    cpSales: 'المبيعات', cpUsers: 'المستخدمين والشركاء', cpActivity: 'النشاط', cpHealth: 'صحة النظام', cpSecurity: 'الأمان وبوابة الدفع', cpSettings: 'إعدادات المنصة', cpLinks: 'اختصارات',
    k_revenue: 'إجمالي المبيعات', k_revenue_30d: 'مبيعات آخر 30 يوم', k_commission: 'عمولة المنصة', k_listing_fees: 'رسوم الإعلانات', k_bookings_paid: 'حجوزات مدفوعة', k_esim_orders: 'شرائح eSIM مباعة',
    k_travelers: 'المسافرين', k_travelers_7d: 'مسافرين جدد (7 أيام)', k_agencies_active: 'مكاتب فعّالة', k_agencies_suspended: 'مكاتب موقوفة', k_applications_pending: 'طلبات انضمام بالانتظار', k_push_devices: 'أجهزة الإشعارات',
    k_requests: 'طلبات السفر', k_requests_open: 'طلبات مفتوحة الحين', k_offers: 'عروض الأسعار', k_special_offers_live: 'عروض خاصة منشورة', k_free_nights_given: 'ليالي مجانية مستحقة',
    hJob: 'المهمة التلقائية', hSchedule: 'التوقيت', hLast: 'آخر تشغيل', hStatus: 'الحالة', hFails: 'فشل (24 ساعة)', hPush: 'إشعارات متأخرة', hMail: 'إيميلات متأخرة', hDb: 'حجم قاعدة البيانات', hNoJobs: 'ما في مهام تلقائية.',
    hOk: 'سليم', hFail: 'فشل', hOff: 'متوقف', hRunning: 'يعمل',
    sMode: 'وضع الدفع', sLive: '🟢 حقيقي (LIVE)', sTest: '🧪 تجريبي — ما ينخصم أي مبلغ', sReview: 'مدفوعات تحتاج مراجعة', sAlerts: 'تنبيهات آخر 7 أيام', sAdmins: 'حسابات الإدارة', sNoAlerts: '✅ ما في أي تنبيهات أمنية.',
    sCols: ['الوقت', 'المصدر', 'النوع', 'المرجع'], al_MISMATCH: 'مبلغ أو مرجع غير مطابق', al_BAD_SIGNATURE: 'توقيع Webhook غير صحيح', al_UNKNOWN_INVOICE: 'فاتورة غير معروفة', al_rate_limited: 'محاولات دفع كثيرة', al_error: 'خطأ', al_settle_error: 'خطأ في تأكيد الدفع',
    sAdminsWarn: 'تأكد إن كل حسابات الإدارة مفعّل فيها التحقق بخطوتين (2FA).',
    fWeek: 'أسبوعي (7 أيام)', fMonth: 'شهري (30 يوم)', fQuarter: 'فصلي (90 يوم)',
    sfTicket: 'رسوم المسافر لكل تذكرة طيران',
    fbTitle: 'المبلغ الثابت على المكاتب (العقد 14)', fbHint: 'مبلغ مقطوع عن كل حجز مدفوع بدل النسبة. أي تعديل يُبلَّغ للمكاتب قبل 30 يوم.', fbHotel: 'حجوزات الفنادق (حسب قيمة الفندق في الحجز)', fbExtra: 'الخدمات الإضافية بعد الحجز', fbUpto: 'حتى (د.ك)', fbAbove: 'أكثر من ذلك', fbFee: 'المبلغ (د.ك)', fbTicket: 'تذكرة الطيران (د.ك لكل تذكرة)', fbIntro: 'خصم الفترة التمهيدية من المبلغ الثابت %', fbSfHint: 'تنضاف فوق سعر المكتب ويدفعها المسافر، والمكاتب ما تشوفها. لا تفعّلها قبل ما يعرضها التطبيق للمسافر.', fbSfOn: 'تفعيل رسوم الخدمة على المسافر',
    sfTitle: 'رسوم خدمة المنصة', sfHint: 'مبلغ ثابت (د.ك) يدفعه المسافر فوق سعر المكتب في حجوزات الطلبات. المكتب ما يشوفه، والعمولة وحصة المكتب على سعر المكتب بس. 0 = بدون رسوم.', sfLabel: 'الرسوم لكل حجز (د.ك)', sfSave: 'حفظ الرسوم', sfConfirm: 'تأكيد: رسوم الخدمة تصير {fee} د.ك على الحجوزات الجديدة؟',
    fExtraRate: 'عمولة الخدمات الإضافية بعد الحجز %', fExtraPkgRate: 'عمولة الخدمات الإضافية لحجوزات العروض الخاصة %', fTiersTitle: 'شرائح عمولة حجوزات الطلبات (عقد 12)', fTiersHint: 'النسبة حسب قيمة الحجز، وينخصم منها خصم مستوى المكتب. الفترة التمهيدية لها الأولوية.', fT1Upto: 'الشريحة 1 حتى (د.ك)', fT1Rate: 'الشريحة 1 %', fT2Upto: 'الشريحة 2 حتى (د.ك)', fT2Rate: 'الشريحة 2 %', fT3Rate: 'الشريحة 3 (فوقها) %', fMinPct: 'أقل نسبة عمولة %', fMinKd: 'أقل عمولة للحجز (د.ك)', fPkgRate: 'عمولة حجوزات العروض الخاصة %', fLevelsTitle: 'مستويات المكاتب (آخر 90 يوم)', fSilverB: 'فضي: حجوزات', fSilverR: 'فضي: أقل تقييم', fSilverD: 'فضي: خصم %', fGoldB: 'ذهبي: حجوزات', fGoldR: 'ذهبي: أقل تقييم', fGoldD: 'ذهبي: خصم %', rsLvl: 'مستوى العمولة', lv_regular: 'عادي', lv_silver: 'فضي 🥈', lv_gold: 'ذهبي 🥇', pgTitle: 'بوابة الدفع', pgRef: 'رقم العقد', pgDate: 'تاريخ التوقيع', pgSetup: 'رسوم التفعيل', pgCard: 'فيزا / ماستركارد', pgGcc: 'البطاقات الخليجية والدولية', pgSettle: 'تحويل المبالغ', pgTerm: 'مدة العقد', pgFees: 'رسوم على المسافر', pgTri: 'المكاتب', rsTitle: 'مستوى تعامل المكاتب والرد على المسافرين (آخر 90 يوم)', rsSub: 'المحادثات تُحسب من رسالة المسافر لين أول رد من المكتب. «بدون رد» = رسالة مرّ عليها أكثر من 24 ساعة بدون رد. الفترة التمهيدية ما تنطبق على الخدمات الإضافية.', rsAgency: 'المكتب', rsChats: 'محادثات', rsTurns: 'رسائل المسافرين', rsAvg: 'متوسط الرد', rsMed: 'الرد المعتاد', rs1h: 'خلال ساعة', rsNo: 'بدون رد', rsExtra: 'تسعير الخدمات الإضافية', rsLast: 'آخر رد', rsLevel: 'المستوى', lvGood: 'ممتاز', lvOk: 'جيد', lvSlow: 'بطيء', lvNone: 'لا توجد بيانات', rsMin: 'د', rsHr: 'س', fPromoBox: 'العروض الخاصة', fPlans: 'رسوم الإعلان (د.ك)', fPromoRates: 'العمولة %', fPromo: 'العادية', fFounders: 'الفترة التمهيدية (أول 3 شهور)', fMaxOffers: 'أقصى عدد خيارات أسعار لكل مكتب في الطلب', fFreeShare: 'تمويل الليلة المجانية: % من عمولة المنصة', fFreeShareNote: 'قيمة الليلة المجانية لا تتجاوز هذه النسبة من عمولة المنصة على الحجزين (حجز الاستحقاق + حجز الاستخدام)، فلا تدفع المنصة أكثر مما كسبت. 0 = إيقاف البرنامج.', fTesters: 'إيميلات المجربين لبوابة الدفع (وحد بكل سطر)',
    fTestersNote: 'هذولي بس يقدرون يدفعون في الوضع التجريبي (مع حسابات الإدارة).', fIntro: 'تفعيل الفترة التمهيدية للمكاتب (عمولة مخفضة بعد تفعيل العقد)', fIntroRate: 'عمولة الفترة التمهيدية %', fIntroDays: 'مدة الفترة التمهيدية (بالأيام)', fIntroNote: 'تطبَّق على حجوزات طلبات الأسعار من تاريخ تفعيل عقد المكتب، وبعد انتهاء المدة ترجع نسبة العقد (10%) تلقائياً. مكاتب في الفترة الحين: {n}. تمديد أو تقليل المدة لمكتب معيّن من صفحة الشركاء.', e_bad_intro_days: 'مدة الفترة التمهيدية بين 0 و 730 يوم.', fWa: 'تسجيل الدخول برقم الهاتف في التطبيق (الرمز يوصل على الواتساب)', fWaNote: 'لا تفعّله إلا بعد موافقة Meta على رقم الواتساب وقالب رمز الدخول (otp_login) وإضافة المفاتيح، وإلا ما بيوصل الرمز للمسافر.', fSave: 'حفظ الإعدادات', fSaved: 'تم حفظ الإعدادات.', fConfirm: 'تأكيد حفظ الإعدادات؟ التغيير يطبّق فوراً على التطبيق والبوابة.',
    fNotice: '⚠️ حسب الاتفاقية: أي تعديل على الرسوم أو العمولة يُبلَّغ للشركاء قبل 30 يوم من تطبيقه.',
    e_bad_fee: 'الرسوم لازم تكون بين 0 و 1000 د.ك.', e_bad_commission: 'العمولة لازم تكون بين 0 و 30%.', e_bad_max_offers: 'أقصى عدد الخيارات بين 1 و 10.', e_bad_limit: 'حد الليلة المجانية غير صحيح.', e_bad_email: 'في إيميل غير صحيح.', e_too_many_testers: 'الحد الأقصى 20 إيميل.',
    cpNotReady: 'لوحة التحكم تحتاج تحديث قاعدة البيانات (control_panel.sql). هذي النظرة العامة المختصرة لين يتم التحديث.',
    lk_apps: '📝 طلبات الانضمام', lk_partners: '🏢 الشركاء', lk_allbookings: '🧾 كل الحجوزات', lk_payouts: '💸 التحويلات للمكاتب', lk_promos: '📣 العروض الخاصة', lk_push: '🔔 الإشعارات', lk_esim: '📶 شرائح eSIM', lk_terms: '📄 الشروط والأحكام',
    lk_supabase: '🗄️ Supabase', lk_mf: '💳 MyFatoorah', lk_asc: '🍎 App Store Connect',
  });
  Object.assign(STR.en, {
    wTitle: 'Wallet and free nights', wOn: 'Free-night program on', wNights: 'Nights required per class', wDays: 'Night validity (days)', wShare: 'Max funding: % of platform commission',
    wWeekend: 'Block when the last night is Friday or Saturday', wHolidays: 'Block on public holidays', wHolList: 'Public holidays', wHolFrom: 'From', wHolTo: 'To', wHolName: 'Holiday name', wHolAdd: 'Add', wHolSave: 'Save change', wHolDel: 'Remove', wHolEdit: 'Edit', wHolDays: 'Days', wHolCount: '{n} holidays', wHolNext: 'Next: {x}', wHolNone: 'No holidays added', wHolBad: 'Pick a start and end date (end on or after start)',
    wNote: 'The free night is the night after the required count (e.g. 12 paid, the 13th free), same hotel class. The funding share caps the night value by the platform commission on the earning and using bookings; hand-granted nights have no cap.',
    wGrant: 'Grant a night to a customer', wEmail: 'Customer email', wTier: 'Class', wT5: '5 stars', wT4: '4 stars', wValid: 'Validity (days)', wMemo: 'Note (optional)', wGive: 'Grant night',
    wCols: ['Customer', 'Class', 'Status', 'Type', 'Expires', ''], wManual: 'Manual', wAuto: 'Earned', wSaveDate: 'Save date', wRevoke: 'Revoke', wNone: 'No free nights yet.',
    w_available: 'Available', w_used: 'Used', w_expired: 'Expired', wDone: 'Done', wAskRevoke: 'Revoke this free night?',
    e_no_user: 'No customer with this email.', e_has_night: 'The customer already has an available night in this class.', e_bad_input: 'Invalid input.', e_bad_nights: 'Nights must be between 1 and 60.', e_bad_days: 'Validity must be between 1 and 1095 days.', e_bad_holidays: 'Invalid holiday list.',
    cpTitle: 'Control panel', cpSub: 'All app numbers, system health, security and settings in one place.', cpRefresh: '🔄 Refresh',
    cpSales: 'Sales', cpUsers: 'Users & partners', cpActivity: 'Activity', cpHealth: 'System health', cpSecurity: 'Security & payment gateway', cpSettings: 'Platform settings', cpLinks: 'Shortcuts',
    k_revenue: 'Total sales', k_revenue_30d: 'Sales, last 30 days', k_commission: 'Platform commission', k_listing_fees: 'Listing fees', k_bookings_paid: 'Paid bookings', k_esim_orders: 'eSIMs sold',
    k_travelers: 'Travelers', k_travelers_7d: 'New travelers (7 days)', k_agencies_active: 'Active agencies', k_agencies_suspended: 'Suspended agencies', k_applications_pending: 'Pending applications', k_push_devices: 'Push devices',
    k_requests: 'Trip requests', k_requests_open: 'Open requests now', k_offers: 'Price offers', k_special_offers_live: 'Live special offers', k_free_nights_given: 'Free nights earned',
    hJob: 'Scheduled job', hSchedule: 'Schedule', hLast: 'Last run', hStatus: 'Status', hFails: 'Failures (24h)', hPush: 'Delayed push', hMail: 'Delayed emails', hDb: 'Database size', hNoJobs: 'No scheduled jobs.',
    hOk: 'OK', hFail: 'Failed', hOff: 'Off', hRunning: 'Running',
    sMode: 'Payment mode', sLive: '🟢 Live', sTest: '🧪 Test — no money is charged', sReview: 'Payments to review', sAlerts: 'Alerts, last 7 days', sAdmins: 'Admin accounts', sNoAlerts: '✅ No security alerts.',
    sCols: ['Time', 'Source', 'Type', 'Reference'], al_MISMATCH: 'Amount or reference mismatch', al_BAD_SIGNATURE: 'Bad webhook signature', al_UNKNOWN_INVOICE: 'Unknown invoice', al_rate_limited: 'Too many payment attempts', al_error: 'Error', al_settle_error: 'Payment confirmation error',
    sAdminsWarn: 'Make sure every admin account has two-factor authentication (2FA) on.',
    fWeek: 'Weekly (7 days)', fMonth: 'Monthly (30 days)', fQuarter: 'Quarterly (90 days)',
    sfTicket: 'Traveler fee per flight ticket',
    fbTitle: 'Agency fixed fee (agreement v14)', fbHint: 'A flat amount per paid booking instead of a percentage. Any change must be notified to agencies 30 days ahead.', fbHotel: 'Hotel bookings (by hotel value in the booking)', fbExtra: 'Extra services after booking', fbUpto: 'Up to (KWD)', fbAbove: 'Above that', fbFee: 'Fee (KWD)', fbTicket: 'Flight ticket (KWD per ticket)', fbIntro: 'Introductory discount on the fixed fee %', fbSfHint: 'Added on top of the agency price and paid by the traveler; agencies never see it. Do not enable it before the app shows it to travelers.', fbSfOn: 'Charge the service fee to travelers',
    sfTitle: 'Platform service fee', sfHint: 'Fixed amount (KWD) the traveler pays on top of the agency price on request bookings. Agencies never see it; commission and agency share stay on the agency price. 0 = no fee.', sfLabel: 'Fee per booking (KWD)', sfSave: 'Save fee', sfConfirm: 'Confirm: service fee becomes {fee} KWD on new bookings?',
    fExtraRate: 'Extra services after booking commission %', fExtraPkgRate: 'Extra services on special-offer bookings commission %', fTiersTitle: 'Request-booking commission tiers (agreement v12)', fTiersHint: 'Rate by booking value, minus the agency level discount. The introductory period takes priority.', fT1Upto: 'Tier 1 up to (KWD)', fT1Rate: 'Tier 1 %', fT2Upto: 'Tier 2 up to (KWD)', fT2Rate: 'Tier 2 %', fT3Rate: 'Tier 3 (above) %', fMinPct: 'Minimum commission %', fMinKd: 'Minimum per booking (KWD)', fPkgRate: 'Special-offer bookings commission %', fLevelsTitle: 'Agency levels (last 90 days)', fSilverB: 'Silver: bookings', fSilverR: 'Silver: min rating', fSilverD: 'Silver: discount %', fGoldB: 'Gold: bookings', fGoldR: 'Gold: min rating', fGoldD: 'Gold: discount %', rsLvl: 'Commission level', lv_regular: 'Regular', lv_silver: 'Silver 🥈', lv_gold: 'Gold 🥇', pgTitle: 'Payment gateway', pgRef: 'Contract ref', pgDate: 'signed on', pgSetup: 'Setup fee', pgCard: 'Visa / Mastercard', pgGcc: 'GCC & international cards', pgSettle: 'Settlement', pgTerm: 'Contract term', pgFees: 'Fees on travelers', pgTri: 'Agencies', rsTitle: 'Agency responsiveness to travelers (last 90 days)', rsSub: 'Measured from a traveler message to the agency\'s first reply. "No reply" = a message older than 24 hours with no answer. The introductory period does not apply to extra services.', rsAgency: 'Agency', rsChats: 'Chats', rsTurns: 'Traveler messages', rsAvg: 'Avg reply', rsMed: 'Typical reply', rs1h: 'Within 1h', rsNo: 'No reply', rsExtra: 'Extra-service quote', rsLast: 'Last reply', rsLevel: 'Level', lvGood: 'Excellent', lvOk: 'Good', lvSlow: 'Slow', lvNone: 'No data', rsMin: 'min', rsHr: 'h', fPromoBox: 'Special offers', fPlans: 'Listing fees (KWD)', fPromoRates: 'Commission %', fPromo: 'Standard', fFounders: 'Introductory period (first 3 months)', fMaxOffers: 'Max price options per agency per request', fFreeShare: 'Free night funding: % of platform commission', fFreeShareNote: 'The free night never exceeds this share of the platform commission on the two bookings (earning + using). 0 = program off.', fTesters: 'Payment tester emails (one per line)',
    fTestersNote: 'Only these (plus admins) can pay while in test mode.', fIntro: 'Enable the introductory period for agencies (reduced commission after contract activation)', fIntroRate: 'Introductory commission %', fIntroDays: 'Introductory period (days)', fIntroNote: 'Applies to request bookings from the agency’s contract activation date; the contract rate (10%) returns automatically afterwards. Agencies in the period now: {n}. Extend or shorten it per agency from the Partners page.', e_bad_intro_days: 'Introductory period must be 0–730 days.', fWa: 'Phone number sign-in in the app (code sent on WhatsApp)', fWaNote: 'Turn on only after Meta approves the WhatsApp number and the sign-in template (otp_login) and the keys are added, or travelers will not receive the code.', fSave: 'Save settings', fSaved: 'Settings saved.', fConfirm: 'Save the settings? Changes apply to the app and portal immediately.',
    fNotice: '⚠️ Per the agreement: any change to fees or commission must be notified to partners 30 days before it applies.',
    e_bad_fee: 'Fees must be between 0 and 1000 KWD.', e_bad_commission: 'Commission must be between 0 and 30%.', e_bad_max_offers: 'Max options must be 1–10.', e_bad_limit: 'Invalid free night cap.', e_bad_email: 'An email is invalid.', e_too_many_testers: 'Maximum 20 emails.',
    cpNotReady: 'The control panel needs the database update (control_panel.sql). Showing the short overview until then.',
    lk_apps: '📝 Applications', lk_partners: '🏢 Partners', lk_allbookings: '🧾 All bookings', lk_payouts: '💸 Agency payouts', lk_promos: '📣 Special offers', lk_push: '🔔 Notifications', lk_esim: '📶 eSIMs', lk_terms: '📄 Terms',
    lk_supabase: '🗄️ Supabase', lk_mf: '💳 MyFatoorah', lk_asc: '🍎 App Store Connect',
  });

  const num = (v) => Number(v || 0).toLocaleString(state.lang === 'ar' ? 'ar-KW' : 'en-US');
  const tile = (k, v, tone) => `<div class="card" style="display:flex;flex-direction:column;gap:4px;padding:14px 16px">
    <span class="muted" style="font-size:13px">${esc(t(k))}</span><b style="font-size:24px;color:${tone === 'bad' ? 'var(--bad)' : tone === 'good' ? 'var(--good)' : 'var(--deep)'}">${esc(v)}</b></div>`;
  const grid = (html) => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px">${html}</div>`;
  const section = (title, body) => `<section style="margin-top:26px"><h2 style="margin:0 0 12px">${esc(t(title))}</h2>${body}</section>`;
  const when = (d) => (d ? fmtDate(d) : '—');

  async function wallet() {
    const box = document.getElementById('cp-wallet'); if (!box) return;
    const { data, error } = await sb.rpc('admin_wallet_list');
    if (!box.isConnected) return;   // the admin left the page while loading
    const rows = error ? [] : (data || []);
    const werr = (err) => { const c = (String(err.message).match(/no_user|has_night|bad_input/) || [])[0]; toast(c ? t('e_' + c) : t('errGeneric')); };
    box.innerHTML = `<form id="w-grant" data-keep class="card" style="display:flex;flex-direction:column;gap:12px;max-width:760px" novalidate>
        <b>${esc(t('wGrant'))}</b>
        <div class="row" style="gap:12px;align-items:flex-end;flex-wrap:wrap">
          <label class="grow" style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:14px">${esc(t('wEmail'))}<input name="email" type="email" dir="ltr" required></label>
          <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:14px">${esc(t('wTier'))}<select name="tier"><option value="5">${esc(t('wT5'))}</option><option value="4">${esc(t('wT4'))}</option></select></label>
          <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:14px;max-width:130px">${esc(t('wValid'))}<input name="days" type="number" min="1" max="1095" value="365" dir="ltr" required></label></div>
        <label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:14px">${esc(t('wMemo'))}<input name="note" maxlength="200"></label>
        <div><button class="btn" type="submit">${esc(t('wGive'))}</button></div></form>
      <div class="tbl-wrap" style="margin-top:12px">${rows.length ? `<table><thead><tr>${t('wCols').map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>
          <td>${esc(r.name || '—')}<br><span class="muted" dir="ltr" style="font-size:12px">${esc(r.email || '')}</span>${r.note ? `<br><span class="muted" style="font-size:12px">${esc(r.note)}</span>` : ''}</td>
          <td>${esc(r.tier)}★</td><td>${esc(t('w_' + r.status))}</td><td>${esc(t(r.manual ? 'wManual' : 'wAuto'))}</td>
          <td>${r.status === 'used' ? esc(fmtDate(r.used_at)) : `<input type="date" data-w="${esc(r.id)}" value="${esc(String(r.expires_at).slice(0, 10))}" dir="ltr" style="max-width:150px">`}</td>
          <td>${r.status === 'used' ? '' : `<button class="btn ghost small" data-wsave="${esc(r.id)}">${esc(t('wSaveDate'))}</button> ${r.status === 'available' ? `<button class="btn ghost small" data-wrev="${esc(r.id)}">${esc(t('wRevoke'))}</button>` : ''}`}</td></tr>`).join('')}</tbody></table>` : `<p class="muted">${esc(t('wNone'))}</p>`}</div>`;
    box.querySelector('#w-grant').onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const { error: err } = await sb.rpc('admin_wallet_grant', { p_email: String(f.get('email') || '').trim(), p_tier: parseInt(f.get('tier'), 10), p_days: parseInt(f.get('days'), 10), p_note: String(f.get('note') || '') });
      if (err) return werr(err);
      toast(t('wDone')); wallet();
    };
    box.querySelectorAll('[data-wsave]').forEach((b) => { b.onclick = async () => {
      const v = box.querySelector(`[data-w="${b.dataset.wsave}"]`).value; if (!v) return;
      const { error: err } = await sb.rpc('admin_wallet_set', { p_id: b.dataset.wsave, p_expires: `${v}T23:59:59+03:00`, p_revoke: false });
      if (err) return werr(err);
      toast(t('wDone')); wallet();
    }; });
    box.querySelectorAll('[data-wrev]').forEach((b) => { b.onclick = async () => {
      if (!confirm(t('wAskRevoke'))) return;
      const { error: err } = await sb.rpc('admin_wallet_set', { p_id: b.dataset.wrev, p_expires: null, p_revoke: true });
      if (err) return werr(err);
      toast(t('wDone')); wallet();
    }; });
  }

  // Public holidays: a compact sorted table plus one add/edit row. Dates are picked from the calendar.
  let holList = [];
  let holEdit = -1;
  const hDate = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
  // Weekday in the portal's language, date digits always English.
  const hDay = (d) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString(document.documentElement.lang === 'ar' ? 'ar-KW' : 'en-GB', { weekday: 'long' }) : '');
  const hCell = (d) => `<span class="hol-wd">${esc(hDay(d))}</span> <span dir="ltr">${esc(hDate(d))}</span>`;
  const hDays = (h) => Math.round((Date.parse(h.to) - Date.parse(h.from)) / 86400000) + 1;
  const holRender = () => {
    const box = document.getElementById('cp-hols');
    if (!box) return;
    holList.sort((a, b) => a.from.localeCompare(b.from));
    const today = new Date().toISOString().slice(0, 10);
    const next = holList.find((h) => h.to >= today);
    document.getElementById('cp-hol-sum').textContent = `${t('wHolCount', { n: holList.length })}${next ? ' · ' + t('wHolNext', { x: `${next.name || ''} ${hDate(next.from)}`.trim() }) : ''}`;
    box.innerHTML = holList.length ? `<table class="hol-t"><thead><tr><th>${esc(t('wHolName'))}</th><th>${esc(t('wHolFrom'))}</th><th>${esc(t('wHolTo'))}</th><th>${esc(t('wHolDays'))}</th><th></th></tr></thead><tbody>${holList.map((h, k) => `<tr class="${h.to < today ? 'past' : ''}${k === holEdit ? ' editing' : ''}"><td>${esc(h.name || '—')}</td><td>${hCell(h.from)}</td><td>${hCell(h.to)}</td><td dir="ltr">${hDays(h)}</td>
      <td class="act"><button type="button" class="icon-btn" data-hol-edit="${k}" title="${esc(t('wHolEdit'))}" aria-label="${esc(t('wHolEdit'))}">✎</button><button type="button" class="icon-btn" data-hol-del="${k}" title="${esc(t('wHolDel'))}" aria-label="${esc(t('wHolDel'))}">✕</button></td></tr>`).join('')}</tbody></table>` : `<p class="muted" style="margin:0;font-size:13px">${esc(t('wHolNone'))}</p>`;
  };
  async function viewControl() {
    const { data: c, error } = await sb.rpc('admin_control');
    if (error) {
      await fallback();
      const main = document.querySelector('main.main') || document.getElementById('app');
      main?.insertAdjacentHTML('afterbegin', `<p class="notice info" style="margin-bottom:14px">${esc(t('cpNotReady'))}</p>`);
      return;
    }
    const k = c.kpi, h = c.health, s = c.security, st = c.settings;
    const plan = (key) => (st.promo_plans || []).find((p) => p.key === key)?.fee ?? '';

    const jobs = (h.jobs || []).map((j) => {
      const ok = !j.active ? ['', t('hOff')] : j.last_status === 'failed' ? ['bad', t('hFail')] : j.last_status === 'running' ? ['', t('hRunning')] : ['good', t('hOk')];
      return `<tr><td dir="ltr" style="font-weight:700">${esc(j.job)}</td><td dir="ltr"><code>${esc(j.schedule)}</code></td><td>${esc(when(j.last_run))}</td>
        <td><span class="badge ${ok[0]}">${esc(ok[1])}</span></td><td>${j.fails_24h > 0 ? `<b style="color:var(--bad)">${esc(j.fails_24h)}</b>` : '0'}</td></tr>`;
    }).join('');

    const alerts = (s.alerts || []).map((a) => `<tr><td>${esc(when(a.at))}</td><td dir="ltr">${esc(a.source || '')}</td>
      <td><span class="badge bad">${esc(t('al_' + a.kind) || a.kind)}</span></td><td dir="ltr" style="font-size:12px">${esc(a.ref || '')}</td></tr>`).join('');

    const links = ['apps', 'partners', 'allbookings', 'payouts', 'promos', 'push', 'esim', 'terms'].map((r) => `<a class="btn ghost small" href="#/${r}">${esc(t('lk_' + r))}</a>`).join('')
      + `<a class="btn ghost small" href="https://supabase.com/dashboard/project/eyuezkeuxobuvakqpwlu" target="_blank" rel="noopener">${esc(t('lk_supabase'))}</a>`
      + `<a class="btn ghost small" href="https://appstoreconnect.apple.com" target="_blank" rel="noopener">${esc(t('lk_asc'))}</a>`;

    const fld = (label, input) => `<label style="display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:14px">${esc(label)}${input}</label>`;
    const n = (name, val, step, min, max) => `<input name="${name}" type="number" step="${step}" min="${min}" max="${max}" value="${esc(val ?? '')}" dir="ltr" required>`;

    shell('overview', `<div class="top"><div><h1>${esc(t('cpTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(t('cpSub'))}</p></div>
        <button class="btn ghost small" type="button" id="cp-refresh">${esc(t('cpRefresh'))}</button></div>
      ${(k.applications_pending > 0 || s.payments_review > 0 || s.alerts_7d > 0) ? `<div class="notice bad" style="margin-top:12px">
        ${k.applications_pending > 0 ? `<a href="#/apps">${esc(t('k_applications_pending'))}: ${esc(k.applications_pending)}</a> · ` : ''}
        ${s.payments_review > 0 ? `${esc(t('sReview'))}: ${esc(s.payments_review)} · ` : ''}${s.alerts_7d > 0 ? `${esc(t('sAlerts'))}: ${esc(s.alerts_7d)}` : ''}</div>` : ''}
      ${section('cpLinks', `<div class="row" style="gap:8px;flex-wrap:wrap">${links}</div>`)}
      ${section('cpSales', grid(tile('k_revenue', money(k.revenue)) + tile('k_revenue_30d', money(k.revenue_30d)) + tile('k_commission', money(k.commission), 'good')
        + tile('k_listing_fees', money(k.listing_fees)) + tile('k_bookings_paid', num(k.bookings_paid)) + tile('k_esim_orders', num(k.esim_orders))))}
      ${section('cpUsers', grid(tile('k_travelers', num(k.travelers)) + tile('k_travelers_7d', num(k.travelers_7d), 'good') + tile('k_agencies_active', num(k.agencies_active))
        + tile('k_agencies_suspended', num(k.agencies_suspended), k.agencies_suspended > 0 ? 'bad' : '') + tile('k_applications_pending', num(k.applications_pending), k.applications_pending > 0 ? 'bad' : '') + tile('k_push_devices', num(k.push_devices))))}
      ${section('cpActivity', grid(tile('k_requests', num(k.requests)) + tile('k_requests_open', num(k.requests_open)) + tile('k_offers', num(k.offers))
        + tile('k_special_offers_live', num(k.special_offers_live))))}
      ${section('cpSecurity', grid(tile('sMode', s.payments_mode === 'live' ? t('sLive') : t('sTest'), s.payments_mode === 'live' ? 'good' : '')
        + tile('sReview', num(s.payments_review), s.payments_review > 0 ? 'bad' : 'good') + tile('sAlerts', num(s.alerts_7d), s.alerts_7d > 0 ? 'bad' : 'good') + tile('sAdmins', num(s.admins)))
        + `<p class="muted" style="font-size:13px;margin:10px 0">🔐 ${esc(t('sAdminsWarn'))}</p>`
        + (alerts ? `<div class="tbl-wrap"><table><thead><tr>${t('sCols').map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${alerts}</tbody></table></div>` : `<p class="notice good">${esc(t('sNoAlerts'))}</p>`))}
      ${section('cpHealth', grid(tile('hPush', num(h.push_pending), h.push_pending > 0 ? 'bad' : 'good') + tile('hMail', num(h.mail_pending), h.mail_pending > 0 ? 'bad' : 'good') + tile('hDb', `${h.db_size_mb} MB`))
        + `<div class="tbl-wrap" style="margin-top:12px">${jobs ? `<table><thead><tr><th>${esc(t('hJob'))}</th><th>${esc(t('hSchedule'))}</th><th>${esc(t('hLast'))}</th><th>${esc(t('hStatus'))}</th><th>${esc(t('hFails'))}</th></tr></thead><tbody>${jobs}</tbody></table>` : `<p class="muted">${esc(t('hNoJobs'))}</p>`}</div>`)}
      ${section('cpSettings', `<form id="cp-form" data-keep class="card" style="display:flex;flex-direction:column;gap:14px;max-width:760px" novalidate>
        <p class="notice info" style="margin:0">${esc(t('fNotice'))}</p>
        <fieldset style="border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:12px;margin:0;display:flex;flex-direction:column;gap:14px"><legend style="font-weight:800;padding:0 6px">${esc(t('fPromoBox'))}</legend>
          <b style="font-size:14px">${esc(t('fPlans'))}</b>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;align-items:end">${fld(t('fWeek'), n('week', plan('week'), '0.001', 0, 1000))}${fld(t('fMonth'), n('month', plan('month'), '0.001', 0, 1000))}${fld(t('fQuarter'), n('quarter', plan('quarter'), '0.001', 0, 1000))}</div>

</fieldset>
        <div class="row" style="gap:12px;align-items:flex-start"><div class="grow">${fld(t('fMaxOffers'), n('max_offers', st.max_offers, '1', 1, 10))}</div></div>
        ${st.intro_days === undefined ? '' : `<label style="display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px"><input type="checkbox" name="intro_enabled" style="width:auto" ${st.intro_enabled ? 'checked' : ''}> 🎁 ${esc(t('fIntro'))}</label>
        <div class="row" style="gap:12px;align-items:flex-start"><div class="grow">${fld(t('fIntroDays'), n('intro_days', st.intro_days, '1', 0, 730))}</div></div>
        <p class="muted" style="margin:-6px 0 0;font-size:13px">${esc(t('fIntroNote', { n: st.intro_active ?? 0 }))}</p>`}
        ${st.free_night_nights === undefined ? '' : `<fieldset style="border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:12px;margin:0;display:flex;flex-direction:column;gap:12px"><legend style="font-weight:800;padding:0 6px">🎁 ${esc(t('wTitle'))}</legend>
          <label style="display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px"><input type="checkbox" name="free_night_enabled" style="width:auto" ${st.free_night_enabled ? 'checked' : ''}> ${esc(t('wOn'))}</label>
          <div class="row" style="gap:12px;align-items:flex-start"><div class="grow">${fld(t('wNights'), n('free_night_nights', st.free_night_nights, '1', 1, 60))}</div>
            <div class="grow">${fld(t('wDays'), n('free_night_days', st.free_night_days, '1', 1, 1095))}</div><div class="grow">${fld(t('wShare'), n('free_night_share', st.free_night_share, '1', 0, 100))}</div></div>
          <label style="display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px"><input type="checkbox" name="free_night_block_weekend" style="width:auto" ${st.free_night_block_weekend ? 'checked' : ''}> ${esc(t('wWeekend'))}</label>
          <label style="display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px"><input type="checkbox" name="free_night_block_holidays" style="width:auto" ${st.free_night_block_holidays ? 'checked' : ''}> ${esc(t('wHolidays'))}</label>
          <details class="hol-box"><summary><b>${esc(t('wHolList'))}</b><span class="muted" id="cp-hol-sum"></span></summary>
            <div class="hol-scroll" id="cp-hols"></div>
            <div class="hol-add"><label>${esc(t('wHolName'))}<input id="hol-name" maxlength="60"></label><label>${esc(t('wHolFrom'))}<input type="date" id="hol-from" dir="ltr"></label><label>${esc(t('wHolTo'))}<input type="date" id="hol-to" dir="ltr"></label>
              <button class="btn small" type="button" id="cp-hol-add">${esc(t('wHolAdd'))}</button></div></details>
          <p class="muted" style="margin:0;font-size:13px">${esc(t('wNote'))}</p></fieldset>`}
        ${fld(t('fTesters'), `<textarea name="testers" rows="3" dir="ltr">${esc((st.payment_test_emails || []).join('\n'))}</textarea>`)}
        <p class="muted" style="margin:-6px 0 0;font-size:13px">${esc(t('fTestersNote'))}</p>
        <div><button class="btn" type="submit">${esc(t('fSave'))}</button></div></form>`)}
      ${st.free_night_nights === undefined ? '' : section('wTitle', '<div id="cp-wallet"></div>')}`);
    if (st.free_night_nights !== undefined) wallet();

    document.getElementById('cp-refresh').onclick = () => viewControl();
    const hols = document.getElementById('cp-hols');
    if (hols) {
      holList = (st.free_night_holidays || []).map((h) => ({ from: h.from, to: h.to, name: h.name || '' }));
      holEdit = -1;
      holRender();
      const nm = document.getElementById('hol-name'), fr = document.getElementById('hol-from'), to = document.getElementById('hol-to'), add = document.getElementById('cp-hol-add');
      const reset = () => { nm.value = ''; fr.value = ''; to.value = ''; holEdit = -1; add.textContent = t('wHolAdd'); holRender(); };
      fr.addEventListener('change', () => { if (fr.value && (!to.value || to.value < fr.value)) to.value = fr.value; to.min = fr.value; });
      add.onclick = () => {
        if (!fr.value || !to.value || to.value < fr.value) return toast(t('wHolBad'));
        const h = { from: fr.value, to: to.value, name: nm.value.trim() };
        if (holEdit >= 0) holList[holEdit] = h; else holList.push(h);
        reset();
      };
      hols.addEventListener('click', (e) => {
        const d = e.target.closest('[data-hol-del]'), ed = e.target.closest('[data-hol-edit]');
        if (d) { holList.splice(+d.dataset.holDel, 1); reset(); }
        if (ed) { const k = +ed.dataset.holEdit, h = holList[k]; holEdit = k; nm.value = h.name; fr.value = h.from; to.value = h.to; add.textContent = t('wHolSave'); holRender(); nm.focus(); }
      });
    }
    payCard(st);
    feeCard();
    loadResponsiveness();
    document.getElementById('cp-form').onsubmit = async (e) => {
      e.preventDefault();
      if (!confirm(t('fConfirm'))) return;
      const f = new FormData(e.target);
      const p = {
        plans: { week: +f.get('week'), month: +f.get('month'), quarter: +f.get('quarter') },
        max_offers: parseInt(f.get('max_offers'), 10),
        ...(f.has('intro_days') ? { intro_enabled: f.get('intro_enabled') === 'on', intro_days: parseInt(f.get('intro_days'), 10) } : {}),
        ...(f.has('free_night_nights') ? { free_night_enabled: f.get('free_night_enabled') === 'on', free_night_nights: parseInt(f.get('free_night_nights'), 10), free_night_days: parseInt(f.get('free_night_days'), 10),
          free_night_share: +f.get('free_night_share'), free_night_block_weekend: f.get('free_night_block_weekend') === 'on', free_night_block_holidays: f.get('free_night_block_holidays') === 'on',
          free_night_holidays: holList.map((h) => ({ ...h })) } : {}),
        payment_test_emails: String(f.get('testers') || '').split(/[\s,;]+/).map((x) => x.trim()).filter(Boolean),
      };
      const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true;
      const { error: err } = await sb.rpc('admin_update_settings', { p });
      btn.disabled = false;
      if (err) {
        const code = (String(err.message).match(/bad_fee|bad_commission|bad_nights|bad_days|bad_holidays|bad_max_offers|bad_intro_days|bad_limit|bad_email|too_many_testers/) || [])[0];
        return toast(code ? t('e_' + code) : t('errGeneric'));
      }
      toast(t('fSaved'));
      viewControl();
    };
  }

  // Contract v14 fees: agency fixed fee bands (hotel value), per-ticket fee, extra-service bands, intro discount,
  // and the traveler service fee bands (kept off until the app shows it).
  async function feeCard() {
    const main = document.querySelector('main.main') || document.getElementById('app');
    if (!main) return;
    const { data: F, error } = await sb.rpc('admin_fees');
    if (error || !F || !main.isConnected) return;
    const bandRows = (key, bands) => bands.map((b, i) => `<div class="row" style="gap:8px;align-items:flex-end">
      <label class="f" style="width:150px">${esc(b.upto == null ? t('fbAbove') : t('fbUpto'))}<input data-band="${key}" data-i="${i}" data-k="upto" type="number" min="0" step="1" dir="ltr" value="${b.upto == null ? '' : esc(b.upto)}" ${b.upto == null ? 'disabled placeholder="∞"' : ''}></label>
      <label class="f" style="width:130px">${esc(t('fbFee'))}<input data-band="${key}" data-i="${i}" data-k="fee" type="number" min="0" step="0.5" dir="ltr" value="${esc(b.fee)}"></label></div>`).join('');
    main.insertAdjacentHTML('beforeend', `<section class="card" style="margin-top:16px"><h2 style="margin:0 0 4px">${esc(t('fbTitle'))}</h2>
      <p class="muted" style="margin:0 0 10px;font-size:13px">${esc(t('fbHint'))}</p>
      <form id="fb-form" style="display:grid;gap:14px;max-width:760px">
        <fieldset style="border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:12px;margin:0;display:grid;gap:8px"><legend style="font-weight:800;padding:0 6px">${esc(t('fbHotel'))}</legend>${bandRows('fee_hotel_bands', F.fee_hotel_bands)}
          <label class="f" style="width:200px">${esc(t('fbTicket'))}<input name="fee_per_ticket" type="number" min="0" step="0.5" dir="ltr" value="${esc(F.fee_per_ticket)}"></label></fieldset>
        <fieldset style="border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:12px;margin:0;display:grid;gap:8px"><legend style="font-weight:800;padding:0 6px">${esc(t('fbExtra'))}</legend>${bandRows('fee_extra_bands', F.fee_extra_bands)}</fieldset>
        <label class="f" style="width:260px">${esc(t('fbIntro'))}<input name="intro_fee_discount_pct" type="number" min="0" max="100" step="1" dir="ltr" value="${esc(F.intro_fee_discount_pct)}"></label>
        <fieldset style="border:1px solid var(--line,#e5e7eb);border-radius:12px;padding:12px;margin:0;display:grid;gap:8px"><legend style="font-weight:800;padding:0 6px">${esc(t('sfTitle'))}</legend>
          <p class="muted" style="margin:0;font-size:13px">${esc(t('fbSfHint'))}</p>
          <label style="display:flex;gap:10px;align-items:center;font-weight:700;font-size:14px"><input type="checkbox" name="service_fee_enabled" style="width:auto" ${F.service_fee_enabled ? 'checked' : ''}> ${esc(t('fbSfOn'))}</label>
          ${bandRows('service_fee_bands', F.service_fee_bands)}
          <label class="f" style="width:200px">${esc(t('sfTicket'))}<input name="service_fee_per_ticket" type="number" min="0" max="50" step="0.25" dir="ltr" value="${esc(F.service_fee_per_ticket ?? 0)}"></label></fieldset>
        <div><button class="btn" type="submit">${esc(t('sfSave'))}</button></div></form></section>`);
    const form = main.querySelector('#fb-form');
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (!confirm(t('fConfirm'))) return;
      const bands = (key) => F[key].map((b, i) => {
        const g = (k) => form.querySelector(`[data-band="${key}"][data-i="${i}"][data-k="${k}"]`)?.value;
        return b.upto == null ? { fee: Number(g('fee')) } : { upto: Number(g('upto')), fee: Number(g('fee')) };
      });
      const fd = new FormData(form);
      const p = { fee_hotel_bands: bands('fee_hotel_bands'), fee_extra_bands: bands('fee_extra_bands'), service_fee_bands: bands('service_fee_bands'),
        fee_per_ticket: Number(fd.get('fee_per_ticket')), service_fee_per_ticket: Number(fd.get('service_fee_per_ticket')), intro_fee_discount_pct: Number(fd.get('intro_fee_discount_pct')), service_fee_enabled: fd.get('service_fee_enabled') === 'on' };
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      const { error: err } = await sb.rpc('admin_update_fees', { p });
      btn.disabled = false;
      if (err) return toast(t('e_bad_fee'));
      toast(t('fSaved'));
    };
  }

  // Payment gateway contract (read-only summary of the signed MyFatoorah agreement).
  function payCard(st) {
    const f = st?.mf_fees;
    const main = document.querySelector('main.main') || document.getElementById('app');
    if (!main || !st?.payment_provider || !f) return;
    const row = (k, v) => `<tr><td class="muted">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`;
    main.insertAdjacentHTML('beforeend', `<section class="card" style="margin-top:16px"><h2 style="margin:0 0 4px">${esc(t('pgTitle'))}: ${esc(st.payment_provider)}</h2>
      <p class="muted" style="margin:0 0 10px;font-size:13px">${esc(t('pgRef'))} <b dir="ltr">${esc(st.mf_contract_ref || '')}</b> · ${esc(t('pgDate'))} ${esc(fmtDate(st.mf_contract_date))}</p>
      <div class="tbl-wrap"><table><tbody>
        ${row(t('pgSetup'), `${f.setup_kd} KD — ${f.setup_note || ''}`)}
        ${row('KNET', `${f.knet_fils} fils`)}${row(t('pgCard'), `${f.card_pct}%`)}${row(t('pgGcc'), f.gcc_intl)}
        ${row('Apple Pay KNET', `${f.apple_pay_knet_fils} fils`)}${row('Apple Pay Visa', f.apple_pay_card)}${row('Google Pay', f.google_pay)}
        ${row(t('pgSettle'), f.settlement)}${row(t('pgTerm'), f.term)}${row(t('pgFees'), f.no_customer_fees)}${row(t('pgTri'), f.tripartite)}
      </tbody></table></div></section>`);
  }

  // Agency responsiveness: how fast each agency answers travelers in chat.
  async function loadResponsiveness() {
    const { data, error } = await sb.rpc('admin_agency_responsiveness');
    const main = document.querySelector('main.main') || document.getElementById('app');
    if (!main || error) return;
    const dur = (m) => m == null ? '—' : m < 60 ? `${Math.round(m)} ${t('rsMin')}` : `${(m / 60).toFixed(1)} ${t('rsHr')}`;
    const level = (r) => !Number(r.traveler_turns) ? ['', t('lvNone')]
      : (Number(r.median_reply_min) <= 60 && Number(r.unanswered) === 0) ? ['good', t('lvGood')]
      : (Number(r.median_reply_min) <= 240 && Number(r.unanswered) <= 1) ? ['', t('lvOk')] : ['bad', t('lvSlow')];
    const rows = (data || []).map((r) => { const lv = level(r); return `<tr><td><b>${esc(r.agency_name || '')}</b> <span class="muted" dir="ltr">${esc(r.agency_code || '')}</span></td>
      <td><span class="badge ${lv[0]}">${esc(lv[1])}</span></td><td>${esc(t('lv_' + (r.agency_level || 'regular')))}</td><td>${esc(r.chats)}</td><td>${esc(r.traveler_turns)}</td>
      <td>${esc(dur(r.median_reply_min))}</td><td>${esc(dur(r.avg_reply_min))}</td><td>${r.within_1h_pct == null ? '—' : esc(r.within_1h_pct) + '%'}</td>
      <td>${Number(r.unanswered) ? `<b style="color:var(--bad)">${esc(r.unanswered)}</b>` : '0'}</td>
      <td>${r.extra_quote_avg_hrs == null ? '—' : esc(r.extra_quote_avg_hrs) + ' ' + esc(t('rsHr'))}</td><td>${r.last_reply ? esc(when(r.last_reply)) : '—'}</td></tr>`; }).join('');
    main.insertAdjacentHTML('beforeend', `<section class="card" style="margin-top:16px"><h2 style="margin:0 0 4px">${esc(t('rsTitle'))}</h2><p class="muted" style="margin:0 0 10px;font-size:13px">${esc(t('rsSub'))}</p>
      <div class="tbl-wrap"><table><thead><tr><th>${esc(t('rsAgency'))}</th><th>${esc(t('rsLevel'))}</th><th>${esc(t('rsLvl'))}</th><th>${esc(t('rsChats'))}</th><th>${esc(t('rsTurns'))}</th><th>${esc(t('rsMed'))}</th><th>${esc(t('rsAvg'))}</th><th>${esc(t('rs1h'))}</th><th>${esc(t('rsNo'))}</th><th>${esc(t('rsExtra'))}</th><th>${esc(t('rsLast'))}</th></tr></thead>
      <tbody>${rows || `<tr><td colspan="11" class="muted">${esc(t('lvNone'))}</td></tr>`}</tbody></table></div></section>`);
  }

  return { viewControl };
}
