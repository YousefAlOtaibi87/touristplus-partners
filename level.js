// Agency level & commission page: current level, how the commission is worked out, and progress to the next level.
export function installLevel(ctx) {
  const { sb, t, esc, fmtDate, shell } = ctx;
  const STR = {
    ar: { lvTitle: 'مستواي وعمولتي', lvSub: 'مستواك يتحدث تلقائياً أول كل شهر من أدائك في آخر 90 يوم، وكل ما ارتفع مستواك نزلت عمولتك.',
      lv_regular: 'عادي', lv_silver: 'فضي 🥈', lv_gold: 'ذهبي 🥇', lvNow: 'مستواك الحالي', lvUpdated: 'آخر تحديث', lvViol: 'رجع مستواك للعادي بسبب مخالفة مسجّلة عليك، ويتحدث من جديد أول الشهر.',
      lvTiers: 'نسبة العمولة حسب قيمة الحجز', lvUpto: 'حتى {v} د.ك', lvOver: 'أكثر من {v} د.ك', lvYourRate: 'نسبتك بعد خصم مستواك', lvMin: 'العمولة نسبة مئوية فقط بدون حد أدنى أو مبلغ ثابت، وتنثبت النسبة على الحجز وقت الدفع.',
      lvPkg: 'حجوزات العروض الخاصة: {r}%', lvIntro: '🎁 أنت في الفترة التمهيدية: عمولتك {r}% على حجوزات الطلبات حتى {d}، وبعدها تُطبَّق الشرائح.',
      lvNext: 'عشان توصل للمستوى {l}', lvTop: 'أنت في أعلى مستوى 👏 حافظ على أدائك.', lvBookings: 'حجوزات مدفوعة', lvRating: 'تقييم المسافرين', lvResp: 'الرد المعتاد على المسافرين', lvNoViol: 'بدون مخالفات', lvDocs: 'رفع مستندات الحجز خلال 48 ساعة',
      lvMinutes: '{m} دقيقة', lvNoData: 'لا توجد بيانات بعد', lvNoRating: 'لا يوجد تقييم بعد', lvPerks: 'مزايا المستويات', lvSilverPerk: 'خصم {d}% من نسبة الشريحة', lvGoldPerk: 'خصم {d}% من نسبة الشريحة + نشر العروض الخاصة بدون رسوم إعلان (بحد أقصى عرضين في نفس الوقت)',
      lvFreeAd: 'تقدر تنشر عروضك الخاصة بدون رسوم إعلان، بحد أقصى {m} عروض منشورة في نفس الوقت (منشور الحين: {n}).', lvFreeUsed: 'وصلت الحد: {m} عروض مجانية منشورة في نفس الوقت.' },
    en: { lvTitle: 'My level & commission', lvSub: 'Your level updates automatically on the 1st of each month from your last 90 days; the higher your level, the lower your commission.',
      lv_regular: 'Regular', lv_silver: 'Silver 🥈', lv_gold: 'Gold 🥇', lvNow: 'Your level', lvUpdated: 'Last updated', lvViol: 'Your level went back to Regular because of a recorded violation; it updates again on the 1st.',
      lvTiers: 'Commission by booking value', lvUpto: 'Up to {v} KWD', lvOver: 'Over {v} KWD', lvYourRate: 'Your rate after level discount', lvMin: 'Commission is a percentage only, with no minimum or fixed amount; the rate is fixed on the booking at payment.',
      lvPkg: 'Special-offer bookings: {r}%', lvIntro: '🎁 You are in the introductory period: {r}% on request bookings until {d}, then the tiers apply.',
      lvNext: 'To reach {l}', lvTop: 'You are at the top level 👏 Keep it up.', lvBookings: 'Paid bookings', lvRating: 'Traveler rating', lvResp: 'Typical reply to travelers', lvNoViol: 'No violations', lvDocs: 'Booking documents uploaded within 48h',
      lvMinutes: '{m} min', lvNoData: 'No data yet', lvNoRating: 'Not rated yet', lvPerks: 'Level benefits', lvSilverPerk: '{d}% off the tier rate', lvGoldPerk: '{d}% off the tier rate + special-offer ads with no listing fee (up to two live at the same time)',
      lvFreeAd: 'You can publish special offers with no listing fee, up to {m} live at the same time (live now: {n}).', lvFreeUsed: 'Limit reached: {m} free offers live at the same time.' },
  };
  Object.keys(STR).forEach((l) => Object.assign(ctx.STR[l], STR[l]));

  async function viewLevel() {
    const { data: L, error } = await sb.rpc('my_level');
    if (error || !L) return shell('level', `<p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const f = L.facts || {}, R = L.rules || {}, lv = L.level || 'regular';
    const disc = lv === 'regular' ? 0 : Number(R[lv]?.discount || 0);
    let prev = 0;
    const tiers = (L.tiers || []).map((x) => { const label = x.upto == null ? t('lvOver', { v: prev }) : t('lvUpto', { v: x.upto }); prev = x.upto ?? prev;
      return `<tr><td>${esc(label)}</td><td dir="ltr">${esc(x.rate)}%</td><td dir="ltr"><b>${esc(Math.max(Number(x.rate) - disc, Number(L.min_pct)))}%</b></td></tr>`; }).join('');
    const next = lv === 'regular' ? 'silver' : lv === 'silver' ? 'gold' : null;
    const ok = (b) => (b ? '✅' : '⬜');
    const reqs = next ? (() => { const r = R[next] || {}; const rated = Number(f.reviews) > 0;
      const resp = f.median_reply_min == null ? t('lvNoData') : t('lvMinutes', { m: f.median_reply_min });
      const respOk = !Number(f.turns) || (next === 'gold' ? Number(f.median_reply_min) <= 60 && !Number(f.unanswered) : Number(f.median_reply_min) <= 240 && Number(f.unanswered) <= 1);
      return `<ul style="margin:0;padding-inline-start:18px;display:flex;flex-direction:column;gap:6px">
        <li>${ok(Number(f.bookings) >= Number(r.bookings))} ${esc(t('lvBookings'))}: <b dir="ltr">${esc(f.bookings)} / ${esc(r.bookings)}</b></li>
        <li>${ok(!rated || Number(f.rating) >= Number(r.rating))} ${esc(t('lvRating'))}: <b dir="ltr">${rated ? esc(Number(f.rating).toFixed(1)) + ' / 5' : esc(t('lvNoRating'))}</b> (≥ ${esc(r.rating)})</li>
        <li>${ok(respOk)} ${esc(t('lvResp'))}: <b>${esc(resp)}</b></li>
        <li>${ok(!Number(f.violations))} ${esc(t('lvNoViol'))}</li>
        ${next === 'gold' ? `<li>${ok(!Number(f.late_docs))} ${esc(t('lvDocs'))}</li>` : ''}</ul>`; })() : `<p style="margin:0">${esc(t('lvTop'))}</p>`;
    shell('level', `
      <div class="top"><div><h1>${esc(t('lvTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(t('lvSub'))}</p></div></div>
      ${L.intro?.on ? `<p class="notice good">${esc(t('lvIntro', { r: L.intro.rate, d: fmtDate(L.intro.until) }))}</p>` : ''}
      ${L.note === 'violation' ? `<p class="notice bad">${esc(t('lvViol'))}</p>` : ''}
      <div class="card" style="display:flex;flex-direction:column;gap:6px"><span class="muted">${esc(t('lvNow'))}</span>
        <div style="font-size:26px;font-weight:800;color:#10272B">${esc(t('lv_' + lv))}</div>
        ${L.updated_at ? `<span class="muted" style="font-size:12px">${esc(t('lvUpdated'))}: ${esc(fmtDate(L.updated_at))}</span>` : ''}
        ${lv === 'gold' ? `<span class="badge ${L.free_ads_live >= L.free_ads_max ? '' : 'good'}" style="align-self:flex-start">${esc(t(L.free_ads_live >= L.free_ads_max ? 'lvFreeUsed' : 'lvFreeAd', { m: L.free_ads_max, n: L.free_ads_live || 0 }))}</span>` : ''}</div>
      <div class="card" style="margin-top:12px"><h2 style="margin:0 0 8px">${esc(t('lvTiers'))}</h2>
        <div class="tbl-wrap"><table><thead><tr><th></th><th>%</th><th>${esc(t('lvYourRate'))}</th></tr></thead><tbody>${tiers}</tbody></table></div>
        <p class="muted" style="margin:8px 0 0;font-size:13px">${esc(t('lvMin', { p: L.min_pct, k: L.min_kd }))} · ${esc(t('lvPkg', { r: L.package_rate }))}</p></div>
      <div class="card" style="margin-top:12px"><h2 style="margin:0 0 8px">${next ? esc(t('lvNext', { l: t('lv_' + next) })) : esc(t('lv_gold'))}</h2>${reqs}</div>
      <div class="card" style="margin-top:12px"><h2 style="margin:0 0 8px">${esc(t('lvPerks'))}</h2>
        <p style="margin:0 0 4px"><b>${esc(t('lv_silver'))}:</b> ${esc(t('lvSilverPerk', { d: R.silver?.discount }))}</p>
        <p style="margin:0"><b>${esc(t('lv_gold'))}:</b> ${esc(t('lvGoldPerk', { d: R.gold?.discount }))}</p></div>`);
  }
  return { viewLevel };
}
