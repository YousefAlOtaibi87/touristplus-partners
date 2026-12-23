// «كود المكتب»: agency submits its Instagram post link, gets its invite code after admin approval,
// and sees monthly totals only (no traveler data). Admin reviews the links.
export function installReferral(ctx) {
  const { sb, t, esc, fmtDate, shell, toast } = ctx;
  const STR = {
    ar: { navReferral: 'كود المكتب', navReferrals: 'أكواد المكاتب',
      rfTitle: 'كود المكتب', rfSub: 'انشر في إنستقرام إنك موجود في تطبيق TheTouristPlus، وحط رابط المنشور هنا. بعد اعتماده يطلع لك كود تعطيه لمتابعينك.',
      rfHow: 'المسافر يدخل الكود وقت التسجيل أو خلال {d} أيام قبل أول حجز. لك {r} د.ك رصيد عن كل حجز رحلة مدفوع له لمدة {m} شهور، أياً كان المكتب المنفّذ، وتنحسب بعد رجوعه من الرحلة بدون إلغاء. الرصيد يُخصم من المبالغ الثابتة أو رسوم إعلان العروض الخاصة (بدون كاش) وينتهي بعد 12 شهر. والمسافر ياخذ خصم {e}% على شرائح eSIM.',
      rfPrivacy: 'ما نعرض لك أي بيانات عن المسافرين، بس أرقام مجمّعة لكل شهر، والكود ما يعطيك أفضلية بالطلبات.',
      rfUrl: 'رابط منشور الإنستقرام', rfSend: 'إرسال للمراجعة', rfResend: 'تحديث الرابط وإعادة الإرسال',
      rf_pending: 'قيد المراجعة', rf_approved: 'معتمد ✅', rf_rejected: 'مرفوض', rfStatus: 'الحالة', rfYourCode: 'كودك', rfNote: 'ملاحظة الإدارة',
      rfBalance: 'رصيدك المتاح', rfMonth: 'الشهر', rfSignups: 'مسافرين سجلوا بكودك', rfCredits: 'حجوزات انحسبت', rfCreditKwd: 'الرصيد المكتسب',
      rfNone: 'لا توجد أرقام بعد', rfOff: 'البرنامج مو مفعّل حالياً، تقدر ترسل الرابط من الحين.', rfNotReady: 'هالخاصية مو جاهزة بعد.',
      e_bad_url: 'الرابط لازم يكون رابط منشور إنستقرام (instagram.com/p/… أو /reel/…).', e_agency_not_active: 'الكود متاح للمكاتب المعتمدة بس.',
      rfaTitle: 'أكواد المكاتب', rfaAgency: 'المكتب', rfaPost: 'المنشور', rfaTravelers: 'مسافرين', rfaApprove: 'اعتماد', rfaReject: 'رفض', rfaReason: 'سبب الرفض (يظهر للمكتب)', rfaEmpty: 'ما في طلبات', rfaOpen: 'فتح', rfaDone: 'تم الحفظ',
      rfPayBtn: 'انشر من رصيد الكود: {plan} ({fee} د.ك)', rfNoCredit: 'رصيدك ما يكفي لهالمدة.', rfUseAds: 'تقدر تستخدم الرصيد بعد لنشر عروضك الخاصة (أسبوعي/شهري/فصلي) لما يغطي المدة كاملة.' },
    en: { navReferral: 'Agency code', navReferrals: 'Agency codes',
      rfTitle: 'Agency code', rfSub: 'Post on Instagram that you are on the TheTouristPlus app and paste the post link here. Once approved you get a code to share with your followers.',
      rfHow: 'Travelers enter the code at sign-up or within {d} days, before their first booking. You earn KWD {r} credit per paid trip booking they make for {m} months, whichever agency delivers it, counted after they return with no cancellation. Credit offsets fixed fees or ad fees (no cash) and expires after 12 months. Travelers get {e}% off eSIMs.',
      rfPrivacy: 'You see no traveler data — only monthly totals — and the code gives you no priority on requests.',
      rfUrl: 'Instagram post link', rfSend: 'Send for review', rfResend: 'Update link and resend',
      rf_pending: 'Under review', rf_approved: 'Approved ✅', rf_rejected: 'Rejected', rfStatus: 'Status', rfYourCode: 'Your code', rfNote: 'Admin note',
      rfBalance: 'Available credit', rfMonth: 'Month', rfSignups: 'Travelers who used your code', rfCredits: 'Bookings counted', rfCreditKwd: 'Credit earned',
      rfNone: 'No figures yet', rfOff: 'The program is not switched on yet; you can send your link now.', rfNotReady: 'This feature is not ready yet.',
      e_bad_url: 'The link must be an Instagram post (instagram.com/p/… or /reel/…).', e_agency_not_active: 'The code is for approved agencies only.',
      rfaTitle: 'Agency codes', rfaAgency: 'Agency', rfaPost: 'Post', rfaTravelers: 'Travelers', rfaApprove: 'Approve', rfaReject: 'Reject', rfaReason: 'Reason (shown to the agency)', rfaEmpty: 'No requests', rfaOpen: 'Open', rfaDone: 'Saved',
      rfPayBtn: 'Publish with code credit: {plan} (KWD {fee})', rfNoCredit: 'Not enough credit for this plan.', rfUseAds: 'You can also use the credit to publish special offers (week/month/quarter) when it covers the whole plan.' },
  };
  Object.keys(STR).forEach((l) => Object.assign(ctx.STR[l], STR[l]));
  const errMsg = (code) => t('e_' + code) !== 'e_' + code ? t('e_' + code) : t('errGeneric');
  const safeUrl = (u) => (/^https:\/\/(www\.)?instagram\.com\//i.test(u || '') ? u : '');

  async function viewReferral() {
    const { data: R, error } = await sb.rpc('my_referral');
    if (error || !R) return shell('referral', `<div class="top"><h1>${esc(t('rfTitle'))}</h1></div><p class="notice bad">${esc(t(error ? 'rfNotReady' : 'errGeneric'))}</p>`);
    const c = R.code || null;
    const months = (R.months_list || []).map((m) => `<tr><td dir="ltr">${esc(m.month)}</td><td>${esc(m.signups)}</td><td>${esc(m.credits)}</td><td dir="ltr">${esc(Number(m.credit_kwd).toFixed(3))}</td></tr>`).join('');
    shell('referral', `
      <div class="top"><div><h1>${esc(t('rfTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(t('rfSub'))}</p></div></div>
      ${R.enabled ? '' : `<p class="notice">${esc(t('rfOff'))}</p>`}
      <div class="card"><p style="margin:0 0 6px">${esc(t('rfHow', { d: 7, r: R.reward_kwd, m: R.months, e: R.esim_pct }))}</p>
        <p style="margin:0 0 6px">${esc(t('rfUseAds'))}</p>
        <p class="muted" style="margin:0;font-size:13px">${esc(t('rfPrivacy'))}</p></div>
      ${c ? `<div class="card" style="margin-top:12px;display:flex;flex-direction:column;gap:6px">
        <span class="muted">${esc(t('rfStatus'))}: <b>${esc(t('rf_' + c.status))}</b> · ${esc(fmtDate(c.submitted_at))}</span>
        ${c.code ? `<span class="muted">${esc(t('rfYourCode'))}</span><div dir="ltr" style="font-size:28px;font-weight:800;letter-spacing:3px;color:#10272B">${esc(c.code)}</div>` : ''}
        ${c.note ? `<p class="notice ${c.status === 'rejected' ? 'bad' : ''}" style="margin:0">${esc(t('rfNote'))}: ${esc(c.note)}</p>` : ''}
        <span class="muted">${esc(t('rfBalance'))}: <b dir="ltr">${esc(Number(R.balance || 0).toFixed(3))}</b> د.ك</span></div>` : ''}
      <form id="rf-form" class="card" style="margin-top:12px;display:flex;flex-direction:column;gap:8px">
        <label style="display:flex;flex-direction:column;gap:6px;font-weight:700">${esc(t('rfUrl'))}
          <input name="url" type="url" dir="ltr" required placeholder="https://www.instagram.com/p/…" value="${esc(c?.instagram_url || '')}"></label>
        <button class="btn" type="submit" style="align-self:flex-start">${esc(t(c ? 'rfResend' : 'rfSend'))}</button></form>
      <div class="card" style="margin-top:12px"><div class="tbl-wrap"><table><thead><tr><th>${esc(t('rfMonth'))}</th><th>${esc(t('rfSignups'))}</th><th>${esc(t('rfCredits'))}</th><th>${esc(t('rfCreditKwd'))}</th></tr></thead>
        <tbody>${months || `<tr><td colspan="4" class="muted">${esc(t('rfNone'))}</td></tr>`}</tbody></table></div></div>`);
    const f = document.getElementById('rf-form');
    if (f) f.onsubmit = async (e) => {
      e.preventDefault();
      const btn = f.querySelector('button'); btn.disabled = true;
      const { data, error: err } = await sb.rpc('agency_referral_request', { p_instagram_url: String(new FormData(f).get('url') || '').trim() });
      btn.disabled = false;
      if (err || data?.error) return toast(errMsg(data?.error));
      toast(t('rfaDone')); viewReferral();
    };
  }

  async function viewReferralsAdmin() {
    const { data, error } = await sb.rpc('admin_referrals');
    if (error) return shell('referrals', `<div class="top"><h1>${esc(t('rfaTitle'))}</h1></div><p class="notice bad">${esc(t('rfNotReady'))}</p>`);
    const rows = (data || []).map((r) => { const u = safeUrl(r.instagram_url);
      return `<tr><td>${esc(r.agency)} <span class="badge" dir="ltr">${esc(r.agency_code || '')}</span></td>
        <td>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t('rfaOpen'))}</a>` : '—'}</td>
        <td>${esc(t('rf_' + r.status))}${r.status === 'approved' ? ` <b dir="ltr">${esc(r.code)}</b>` : ''}</td>
        <td>${esc(r.travelers)}</td><td dir="ltr">${esc(Number(r.balance || 0).toFixed(3))}</td>
        <td><form data-rv="${esc(r.agency_id)}" class="row" style="gap:6px;flex-wrap:wrap">
          <input name="note" placeholder="${esc(t('rfaReason'))}" style="min-width:160px">
          <button class="btn small" name="ok" value="1" type="submit">${esc(t('rfaApprove'))}</button>
          <button class="btn ghost small" name="ok" value="0" type="submit">${esc(t('rfaReject'))}</button></form></td></tr>`; }).join('');
    shell('referrals', `<div class="top"><h1>${esc(t('rfaTitle'))}</h1></div>
      <div class="card"><div class="tbl-wrap"><table><thead><tr><th>${esc(t('rfaAgency'))}</th><th>${esc(t('rfaPost'))}</th><th>${esc(t('rfStatus'))}</th><th>${esc(t('rfaTravelers'))}</th><th>${esc(t('rfBalance'))}</th><th></th></tr></thead>
      <tbody>${rows || `<tr><td colspan="6" class="muted">${esc(t('rfaEmpty'))}</td></tr>`}</tbody></table></div></div>`);
    document.querySelectorAll('form[data-rv]').forEach((f) => (f.onsubmit = async (e) => {
      e.preventDefault();
      const ok = e.submitter?.value === '1';
      const { data: d, error: err } = await sb.rpc('admin_referral_review', { p_agency: f.dataset.rv, p_approve: ok, p_note: String(new FormData(f).get('note') || '') });
      if (err || d?.error) return toast(t('errGeneric'));
      toast(t('rfaDone')); viewReferralsAdmin();
    }));
  }
  return { viewReferral, viewReferralsAdmin };
}
