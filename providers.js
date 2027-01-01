// Admin only: one page per add-on service (transfer, activities, Disney, matches, cars, trains, ski, cruise), laid out like
// the bed-banks page. Each company: status, on/off, currency, commission/margin, coverage, booking method, how we pay them,
// cancellation policy, contact and last update. Saving uses the existing admin RPCs (admin_addon_provider_save checks
// my_role() = 'admin'); the extra fields use admin_addon_provider_extra(_save) from docs/sql/2027-01-01-provider-extras.sql.
// Nothing here touches prices, payments or partner bookings.
export function installProviders(ctx) {
  const { sb, t, esc, shell, toast, fmtDate, STR } = ctx;
  Object.assign(STR.ar, {
    navProviders: 'صفحات المزوّدين', pvTitle: 'المزوّدين حسب الخدمة',
    pvSub: 'كل خدمة بصفحتها. الترتيب: المفعّل أول، بعده الموافق، بعده اللي ننتظره. التشغيل والإيقاف يطلع ويختفي من التطبيق على طول.',
    pvSvc: { transfer: 'توصيل وسائق', activities: 'أنشطة وجولات', disney: 'ديزني', matches: 'مباريات', cars: 'سيارات', trains: 'قطارات', ski: 'تزلج', cruise: 'كروز', hotels: 'فنادق مباشرة' },
    pvCols: ['المزوّد', '', 'الحالة', 'بالتطبيق', 'العملة', 'العمولة / الهامش', 'الدول والمدن', 'طريقة الحجز', 'الدفع لهم', 'سياسة الإلغاء', 'التواصل', 'آخر تحديث'],
    st_pending: 'ما قدّمنا', st_applied: 'قدّمنا ننتظر الرد', st_approved: 'تمت الموافقة', st_rejected: 'مرفوض', st_cancelled: 'ملغاة',
    pvOn: 'مفعّل', pvOff: 'موقوف', pvEdit: 'تعديل', pvBack: 'رجوع', pvSave: 'حفظ', pvSaved: 'انحفظ', pvNone: 'ما في مزوّدين بهالخدمة.',
    pvName: 'الاسم', pvStatus: 'الحالة', pvActive: 'مفعّل بالتطبيق (يطلع للمسافر على طول)', pvCur: 'العملة', pvComm: 'العمولة أو الهامش',
    pvCover: 'الدول والمدن (بالإنجليزي، بينهم فاصلة)', pvMethod: 'طريقة الحجز', pvPay: 'طريقة الدفع لهم', pvCancel: 'سياسة الإلغاء', pvContact: 'التواصل (إيميل / هاتف)',
    pvMails: 'إيميلات الحجوزات الآلية (توصيل)', pvOffers: 'وش يقدّمون', pvLink: 'رابط العمولة (https)', pvNote: 'ملاحظات (لك بس)', pvAcct: 'حسابنا عندهم',
    bm_api: 'API', bm_email: 'إيميل آلي', bm_manual: 'يدوي من موقعهم / لوحتهم', bm_affiliate: 'رابط أفلييت', bm_: '—',
    pvNoExtra: 'خانات طريقة الحجز والإلغاء والتواصل تشتغل بعد تطبيق ملف SQL المرفق بالـ PR.',
    pvPrices: 'الأسعار بالنظام (للعرض بس)', pvPricesNone: 'ما في أسعار مخزّنة لهذا المزوّد بالنظام للحين.', pvPricesErr: 'ما قدرنا نحمّل الأسعار.', pvNet: 'الصافي للشركة', pvHidden: 'مخفي عن المسافرين', pvShown: 'يطلع للمسافرين', pvRows: '{n} سعر', pvTours: 'جولات', pvOffersList: 'عروض',
    pvPcols: ['الخيار', 'السيارة', 'الاتجاه', 'لين كم راكب', 'الصافي', 'سعر المسافر'], pvRcols: ['المسار', 'E-Class صافي', 'V-Class صافي', ''], pvTcols: ['الجولة', 'الوحدة', 'السعر المعلن', 'خصم الوكيل', 'ساعات الإلغاء', ''], pvOcols: ['الخيار', 'الفترة', 'السعر', 'العمولة'], pvXcols: ['الخدمة', 'السيارة', 'المقاعد', 'الوحدة', 'الصافي', 'السنة'],
    pvRoutes: 'مسارات التوصيل', pvRates: 'جدول أسعار الشركة (مرجع)', pvRatesNote: 'هذا جدول الشركة كما وصلنا، للمرجع. الأسعار اللي يشوفها المسافر هي اللي فوق.', pvNight: 'التوصيل من 10 بالليل لين 6 الصبح عليه إضافة {n}% على المسافر.',
    pvPricesAff: 'هذا المزوّد بالعمولة (رابط أفلييت)، والأسعار من موقعهم مباشرة، فما في أسعار مخزّنة عندنا.', pvPricesApi: 'أسعار هذا المزوّد تجي مباشرة من نظامهم (API) وقت البحث، فما في أسعار مخزّنة عندنا.', pvSiteLink: 'موقع المزوّد', pvDir: { arrival: 'من المطار', departure: 'إلى المطار', roundtrip: 'ذهاب وعودة' },
    pvVeh: { sedan: 'سيارة صغيرة', van: 'فان', two_vans: 'فانين', sprinter_11: 'ميني باص 11', sprinter_15: 'ميني باص 15' },
    pvWarnOn: 'تأكد إن المزوّد له سعر وطريقة حجز قبل التفعيل — بيطلع للمسافرين على طول. تكمل؟',
    pvLinkReq: 'ما تقدر تفعّل بدون رابط العمولة.', pvBad: 'تأكد من البيانات', pvBadEmail: 'في إيميل مو صحيح.', pvShowClosed: 'إظهار المرفوض والملغى',
  });
  Object.assign(STR.en, {
    navProviders: 'Provider pages', pvTitle: 'Providers by service',
    pvSub: 'One page per service. Order: live first, then approved, then waiting. On/off shows or hides it in the app straight away.',
    pvSvc: { transfer: 'Transfers & chauffeur', activities: 'Activities & tours', disney: 'Disney', matches: 'Matches', cars: 'Cars', trains: 'Trains', ski: 'Ski', cruise: 'Cruises', hotels: 'Direct hotels' },
    pvCols: ['Provider', '', 'Status', 'In app', 'Currency', 'Commission / margin', 'Countries & cities', 'Booking method', 'How we pay them', 'Cancellation', 'Contact', 'Last update'],
    st_pending: 'Not applied', st_applied: 'Applied, waiting', st_approved: 'Approved', st_rejected: 'Rejected', st_cancelled: 'Cancelled',
    pvOn: 'On', pvOff: 'Off', pvEdit: 'Edit', pvBack: 'Back', pvSave: 'Save', pvSaved: 'Saved', pvNone: 'No providers for this service.',
    pvName: 'Name', pvStatus: 'Status', pvActive: 'Live in the app (travelers see it straight away)', pvCur: 'Currency', pvComm: 'Commission or margin',
    pvCover: 'Countries & cities (English, comma separated)', pvMethod: 'Booking method', pvPay: 'How we pay them', pvCancel: 'Cancellation policy', pvContact: 'Contact (e-mail / phone)',
    pvMails: 'Automatic booking e-mails (transfers)', pvOffers: 'What they offer', pvLink: 'Affiliate link (https)', pvNote: 'Notes (private)', pvAcct: 'Our account with them',
    bm_api: 'API', bm_email: 'Automatic e-mail', bm_manual: 'Manual on their site / panel', bm_affiliate: 'Affiliate link', bm_: '—',
    pvNoExtra: 'Booking method, cancellation and contact work once the SQL file in the PR is applied.',
    pvPrices: 'Prices in the system (view only)', pvPricesNone: 'No prices for this provider in the system.', pvPricesErr: 'We could not load the prices.', pvNet: 'Net to the company', pvHidden: 'Hidden from travelers', pvShown: 'Shown to travelers', pvRows: '{n} prices', pvTours: 'Tours', pvOffersList: 'Offers',
    pvPcols: ['Option', 'Vehicle', 'Direction', 'Up to pax', 'Net', 'Traveler price'], pvRcols: ['Route', 'E-Class net', 'V-Class net', ''], pvTcols: ['Tour', 'Unit', 'Public price', 'Agent discount', 'Cancel hours', ''], pvOcols: ['Option', 'Period', 'Price', 'Commission'], pvXcols: ['Service', 'Vehicle', 'Seats', 'Unit', 'Net', 'Year'],
    pvRoutes: 'Transfer routes', pvRates: 'Company rate sheet (reference)', pvRatesNote: 'The company sheet as received, for reference. What travelers see is above.', pvNight: 'Pickups from 22:00 to 06:00 carry a {n}% night supplement for the traveler.',
    pvPricesAff: 'This provider works on commission (affiliate link); prices come straight from their site, so nothing is stored here.', pvPricesApi: 'This provider\'s prices come live from their system (API) at search time, so nothing is stored here.', pvSiteLink: 'Provider site', pvDir: { arrival: 'From the airport', departure: 'To the airport', roundtrip: 'Round trip' },
    pvVeh: { sedan: 'Sedan', van: 'Van', two_vans: 'Two vans', sprinter_11: 'Minibus 11', sprinter_15: 'Minibus 15' },
    pvWarnOn: 'Make sure the provider has a price and a booking method — travelers will see it straight away. Continue?',
    pvLinkReq: 'Add the affiliate link before switching it on.', pvBad: 'Check the details', pvBadEmail: 'One of the e-mails is not valid.', pvShowClosed: 'Show rejected and cancelled',
  });
  const SERVICES = ['transfer', 'activities', 'disney', 'matches', 'cars', 'trains', 'ski', 'cruise', 'hotels'];
  const ST = ['pending', 'applied', 'approved', 'rejected', 'cancelled'];
  const TONE = { approved: 'good', rejected: 'bad', cancelled: 'bad', applied: 'accent', pending: '' };
  const METHODS = ['', 'api', 'email', 'manual', 'affiliate'];
  const rank = (p) => (p.active ? 0 : p.status === 'approved' ? 1 : p.status === 'applied' ? 2 : p.status === 'pending' ? 3 : 4);
  const closed = (p) => p.status === 'rejected' || p.status === 'cancelled';
  let showClosed = false;

  async function load() {
    const [prov, ml, ex] = await Promise.all([sb.rpc('admin_addon_providers'), sb.rpc('admin_transfer_provider_mails'), sb.rpc('admin_addon_provider_extra')]);
    const mails = Object.fromEntries((ml.data || []).map((m) => [m.id, m]));
    const extra = ex.error ? null : Object.fromEntries((ex.data || []).map((m) => [m.id, m]));
    const rows = (prov.data || []).map((p) => ({ ...p, ...(mails[p.id] || {}), ...((extra && extra[p.id]) || {}) }));
    return { error: prov.error, rows, hasExtra: !!extra };
  }

  const tabs = (svc) => `<div class="row" style="gap:6px;flex-wrap:wrap;margin:0 0 12px">${SERVICES.map((k) =>
    `<a class="btn small ${k === svc ? '' : 'ghost'}" href="#/providers/${k}">${esc(t('pvSvc')[k])}</a>`).join('')}</div>`;

  async function viewProviders(svc, id) {
    if (!SERVICES.includes(svc)) svc = 'transfer';
    const { error, rows, hasExtra } = await load();
    const head = `<div class="top"><div><h1>${esc(t('pvTitle'))}</h1><p class="muted" style="margin:4px 0 0;max-width:80ch">${esc(t('pvSub'))}</p></div></div>`;
    if (error) return shell('providers', `${head}<p class="notice bad">${esc(t('errGeneric'))}</p>`);
    if (id) {
      const p = rows.find((r) => r.id === id && r.service === svc);
      if (p) return viewEdit(svc, p, hasExtra);
    }
    const list = rows.filter((p) => p.service === svc && (showClosed || !closed(p))).sort((a, b) => rank(a) - rank(b) || (a.sort || 0) - (b.sort || 0) || a.name.localeCompare(b.name));
    const C = t('pvCols'), cell = (v) => (v ? esc(v) : '<span class="muted">—</span>');
    const wrap = 'style="white-space:normal;min-width:160px;line-height:1.6;overflow-wrap:anywhere"';
    const body = list.map((p) => `<tr>
      <td style="white-space:nowrap"><a href="#/providers/${svc}/${esc(p.id)}" style="font-weight:800">${esc(p.name)}</a></td>
      <td><a class="btn ghost small" href="#/providers/${svc}/${esc(p.id)}">${esc(t('pvEdit'))}</a></td>
      <td><span class="badge ${TONE[p.status] || ''}">${esc(t('st_' + p.status) || p.status)}</span></td>
      <td><button class="btn ${p.active ? '' : 'ghost'} small" type="button" data-toggle="${esc(p.id)}">${esc(t(p.active ? 'pvOn' : 'pvOff'))}</button></td>
      <td dir="ltr" style="white-space:nowrap">${cell(p.currency)}</td>
      <td ${wrap}>${cell(p.commission)}</td>
      <td ${wrap}>${cell(String(p.coverage || p.coverage_text || '').slice(0, 160))}</td>
      <td style="white-space:nowrap">${p.booking_method ? esc(t('bm_' + p.booking_method)) : '<span class="muted">—</span>'}</td>
      <td ${wrap}>${cell(p.payout)}</td>
      <td ${wrap}>${cell(p.cancel_policy)}</td>
      <td ${wrap} dir="auto">${cell(p.contact || p.booking_emails)}</td>
      <td class="muted" style="white-space:nowrap">${p.updated_at ? esc(fmtDate(p.updated_at)) : '—'}</td>
    </tr>`).join('');
    shell('providers', `${head}${tabs(svc)}
      ${hasExtra ? '' : `<p class="notice">${esc(t('pvNoExtra'))}</p>`}
      <label class="ad-switch" style="margin:0 0 10px"><input type="checkbox" id="pvClosed" ${showClosed ? 'checked' : ''}> ${esc(t('pvShowClosed'))}</label>
      ${list.length ? `<div class="tbl-wrap"><table><thead><tr>${C.map((c) => `<th style="text-align:start;white-space:nowrap">${esc(c)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`
        : `<div class="card"><p class="muted" style="margin:0">${esc(t('pvNone'))}</p></div>`}`);
    document.getElementById('pvClosed').onchange = (e) => { showClosed = e.target.checked; viewProviders(svc); };
    document.querySelectorAll('[data-toggle]').forEach((b) => (b.onclick = async () => {
      const p = rows.find((r) => r.id === b.dataset.toggle);
      if (!p) return;
      if (!p.active && !confirmOn()) return;
      b.disabled = true;
      const err = await saveBase(p, !p.active);
      b.disabled = false;
      if (err) return toast(err);
      toast(t('pvSaved')); viewProviders(svc);
    }));
  }

  function confirmOn() { return window.confirm(t('pvWarnOn')); }

  async function saveBase(p, active) {
    const { error } = await sb.rpc('admin_addon_provider_save', {
      p_id: p.id, p_service: p.service, p_name: p.name, p_offers: p.offers || '', p_status: p.status,
      p_commission: p.commission || '', p_currency: p.currency || '', p_payout: p.payout || '', p_account_ref: p.account_ref || '',
      p_link: p.link || '', p_note: p.admin_note || '', p_active: active,
    });
    if (!error) return null;
    return /link_required/.test(error.message) ? t('pvLinkReq') : t('errGeneric');
  }

  // Read only: every price the system holds for this provider, in every service (admin_provider_prices). Nothing here edits a price.
  async function showPrices(p) {
    const box = document.getElementById('pv-prices');
    if (!box) return;
    const { data, error } = await sb.rpc('admin_provider_prices', { p_provider: p.id });
    if (!document.body.contains(box)) return;
    const head = `<h3 style="margin:0 0 8px">${esc(t('pvPrices'))}</h3>`;
    if (error) { box.innerHTML = `${head}<p class="notice bad">${esc(t('pvPricesErr'))}</p>`; return; }
    const ch = data?.chauffeur || [], tours = data?.tours || [], offers = data?.offers || [], rates = data?.rates || [], routes = data?.routes || [];
    const money = (cur, n) => (n === null || n === undefined || n === '' ? '—' : `<span dir="ltr" style="white-space:nowrap">${esc(cur || '')} ${Number(n).toFixed(2)}</span>`);
    const kwd = (n) => `<span dir="ltr" style="white-space:nowrap">${Number(n).toFixed(3)} KWD</span>`;
    const badge = (on) => `<span class="badge ${on ? 'good' : ''}">${esc(t(on ? 'pvShown' : 'pvHidden'))}</span>`;
    const table = (cols, rows) => `<div class="tbl-wrap"><table><thead><tr>${cols.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
    const group = (title, n, on, body) => `<details style="margin:6px 0"><summary><b>${esc(title)}</b> · ${esc(t('pvRows', { n }))}${on === null ? '' : ` · ${badge(on)}`}</summary>${body}</details>`;
    const parts = [];
    for (const c of ch) {
      const rows = c.prices || [];
      parts.push(group(c.title, rows.length, !!c.active, table(t('pvPcols'), rows.map((r) => `<tr><td>${esc(r.variant || '')}</td><td>${esc(r.vehicle ? (t('pvVeh')[r.vehicle] || r.vehicle) : '—')}</td><td>${esc(r.direction ? (t('pvDir')[r.direction] || r.direction) : '—')}</td><td>${esc(r.pax)}</td><td>${money(c.currency, r.net)}</td><td>${kwd(r.kwd)}</td></tr>`))
        + (Number(c.night_pct) > 0 ? `<p class="muted" style="font-size:12px">${esc(t('pvNight', { n: c.night_pct }))}</p>` : '')));
    }
    if (routes.length) parts.push(group(t('pvRoutes'), routes.length, null, table(t('pvRcols'), routes.map((r) => `<tr><td>${esc(r.origin || '')} ← ${esc(r.destination || '')}</td><td>${money('CHF', r.eclass)}</td><td>${money('CHF', r.vclass)}</td><td>${badge(!!r.active)}</td></tr>`))));
    if (tours.length) parts.push(group(t('pvTours'), tours.length, null, table(t('pvTcols'), tours.map((r) => `<tr><td>${esc(r.title)}</td><td>${esc(r.unit || '')}</td><td>${money(r.currency, r.public_price)}</td><td>${r.discount_pct ? esc(r.discount_pct + '%') : '—'}</td><td>${r.cancel_hours ? esc(r.cancel_hours) : '—'}</td><td>${badge(!!r.active)}</td></tr>`))));
    for (const o of offers) {
      const rows = o.prices || [];
      parts.push(group(o.title, rows.length, !!o.active, table(t('pvOcols'), rows.map((r) => `<tr><td>${esc(r.label || '')}</td><td dir="ltr">${esc(r.from || '')} → ${esc(r.to || '')}</td><td>${money(o.currency, r.public_price)}</td><td>${r.commission_pct != null ? esc(r.commission_pct + '%') : '—'}</td></tr>`))));
    }
    if (rates.length) parts.push(group(t('pvRates'), rates.length, null, `<p class="muted" style="font-size:12px">${esc(t('pvRatesNote'))}</p>` + table(t('pvXcols'), rates.map((r) => `<tr><td>${esc(r.service || r.section || '')}</td><td>${esc(r.vehicle || '—')}</td><td>${r.seats ? esc(r.seats) : '—'}</td><td>${esc(r.unit || '')}</td><td>${money(r.currency, r.net)}</td><td>${esc(r.year || '')}</td></tr>`))));
    if (!parts.length) {
      box.innerHTML = `${head}<p class="muted">${esc(t(data?.booking_method === 'affiliate' ? 'pvPricesAff' : data?.booking_method === 'api' ? 'pvPricesApi' : 'pvPricesNone'))}</p>${data?.link ? `<p><a href="${esc(data.link)}" target="_blank" rel="noopener">${esc(t('pvSiteLink'))}</a></p>` : ''}`;
      return;
    }
    box.innerHTML = head + parts.join('');
  }

  function viewEdit(svc, p, hasExtra) {
    const f = (name, label, val, attrs = '') => `<label class="f">${esc(label)}<input name="${name}" value="${esc(val || '')}" ${attrs}></label>`;
    const ta = (name, label, val) => `<label class="f">${esc(label)}<textarea name="${name}" rows="2" maxlength="1000" dir="auto">${esc(val || '')}</textarea></label>`;
    shell('providers', `<div class="top"><div><h1>${esc(p.name)}</h1><p style="margin:6px 0 0"><span class="badge ${TONE[p.status] || ''}">${esc(t('st_' + p.status))}</span>
      <span class="badge ${p.active ? 'good' : ''}">${esc(t(p.active ? 'pvOn' : 'pvOff'))}</span> <span class="muted">${esc(t('pvSvc')[svc])}</span></p></div>
      <a class="btn ghost small" href="#/providers/${svc}">${esc(t('pvBack'))}</a></div>
      <form id="pv-form" data-keep class="card" style="display:flex;flex-direction:column;gap:12px;max-width:640px" novalidate>
        ${f('name', t('pvName'), p.name, 'required maxlength="120" dir="auto"')}
        <label class="f">${esc(t('pvStatus'))}<select name="status">${ST.map((x) => `<option value="${x}" ${p.status === x ? 'selected' : ''}>${esc(t('st_' + x))}</option>`).join('')}</select></label>
        <label class="ad-switch"><input type="checkbox" name="active" ${p.active ? 'checked' : ''}> ${esc(t('pvActive'))}</label>
        ${f('currency', t('pvCur'), p.currency, 'maxlength="20" dir="ltr" list="pv-curs"')}
        <datalist id="pv-curs">${['EUR €', 'USD $', 'GBP £', 'AED د.إ', 'CHF', 'KWD'].map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
        ${f('commission', t('pvComm'), p.commission, 'maxlength="60" dir="auto"')}
        ${f('offers', t('pvOffers'), p.offers, 'maxlength="200" dir="auto"')}
        ${f('payout', t('pvPay'), p.payout, 'maxlength="80" dir="auto"')}
        ${f('account_ref', t('pvAcct'), p.account_ref, 'maxlength="120" dir="ltr"')}
        ${f('link', t('pvLink'), p.link, 'maxlength="600" dir="ltr"')}
        ${svc === 'transfer' ? `${f('booking_emails', t('pvMails'), p.booking_emails, 'maxlength="600" dir="ltr"')}${f('coverage', t('pvCover'), p.coverage, 'maxlength="600" dir="ltr"')}` : ''}
        ${hasExtra ? `${svc === 'transfer' ? '' : f('coverage_x', t('pvCover'), p.coverage_text, 'maxlength="600" dir="ltr"')}
          <label class="f">${esc(t('pvMethod'))}<select name="booking_method">${METHODS.map((m) => `<option value="${m}" ${(p.booking_method || '') === m ? 'selected' : ''}>${esc(t('bm_' + m))}</option>`).join('')}</select></label>
          ${ta('cancel_policy', t('pvCancel'), p.cancel_policy)}${f('contact', t('pvContact'), p.contact, 'maxlength="300" dir="auto"')}` : `<p class="notice">${esc(t('pvNoExtra'))}</p>`}
        ${ta('note', t('pvNote'), p.admin_note)}
        <div><button class="btn" type="submit">${esc(t('pvSave'))}</button></div>
      </form>
      <div id="pv-prices" class="card" style="max-width:900px;margin-top:14px"><h3 style="margin:0">${esc(t('pvPrices'))}</h3><p class="muted">…</p></div>`);
    showPrices(p);
    const form = document.getElementById('pv-form');
    form.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(form), v = (k) => String(fd.get(k) || '').trim();
      const active = form.querySelector('[name=active]').checked;
      if (!v('name')) return toast(t('pvBad'));
      if (active && !p.active && !confirmOn()) return;
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      const next = { ...p, name: v('name'), status: v('status'), currency: v('currency'), commission: v('commission'), offers: v('offers'),
        payout: v('payout'), account_ref: v('account_ref'), link: v('link'), admin_note: String(fd.get('note') || '') };
      let err = await saveBase(next, active);
      if (!err && svc === 'transfer') {
        const { error } = await sb.rpc('admin_transfer_provider_mail_save', { p_id: p.id, p_emails: v('booking_emails'), p_coverage: v('coverage') });
        if (error) err = /bad_email/.test(error.message) ? t('pvBadEmail') : t('errGeneric');
      }
      if (!err && hasExtra) {
        const { error } = await sb.rpc('admin_addon_provider_extra_save', { p_id: p.id, p_booking_method: v('booking_method') || null,
          p_cancel_policy: v('cancel_policy'), p_contact: v('contact'), p_coverage_text: svc === 'transfer' ? null : v('coverage_x') });
        if (error) err = t('errGeneric');
      }
      btn.disabled = false;
      if (err) return toast(err);
      toast(t('pvSaved')); location.hash = `#/providers/${svc}`;
    };
  }
  return { viewProviders };
}
