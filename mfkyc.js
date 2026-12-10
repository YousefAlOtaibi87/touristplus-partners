// MyFatoorah supplier file: the documents and figures MyFatoorah requires before approving an agency
// (establishment vs company), then the tripartite agreement signature. Documents already uploaded at
// registration (licence, signature authorisation, civil ID, IBAN certificate) are reused, not asked again.
// Admin sees the same file read-only, plus the ready-to-paste text for MyFatoorah support (bank details).
export function installMfKyc(ctx) {
  const { sb, t, esc, fmtDate, shell, state, toast, route, downloadTripartite, buildTripartite, loadZip, saveBlob } = ctx;
  const STR = {
    ar: {
      mkTitle: 'ملف MyFatoorah وعقد الأطراف الثلاثة', mkSub: 'MyFatoorah يطلب هذي البيانات والمستندات عشان يعتمد مكتبك ويحوّل حصتك تلقائياً. المستندات اللي رفعتها عند التسجيل ما تحتاج ترفعها مرة ثانية.',
      mkType: 'نوع الكيان', mk_establishment: 'مؤسسة فردية', mk_company: 'شركة',
      mkOnFile: 'مستندات موجودة من التسجيل', mkMissingReg: 'ناقص من التسجيل — حدّثه من صفحة «مستنداتي»',
      d_license: 'الرخصة التجارية', d_signature: 'اعتماد التوقيع', d_civil_id: 'البطاقة المدنية لصاحب المؤسسة', d_iban_cert: 'إثبات بنكي يوضح اسم صاحب الحساب والآيبان',
      d_extract: 'مستخرج حديث يوضح المستفيد الفعلي *', d_owner_civil: 'البطاقة المدنية لصاحب المؤسسة *',
      d_manager_civil: 'البطاقة المدنية لمدير الشركة (حتى لو مو شريك) *', d_partners_civil: 'البطاقات المدنية للشركاء اللي يملكون 25% أو أكثر *',
      d_partner_company_docs: 'مستندات الشريك إذا كان شركة (إن وجد)', d_ubo_civil: 'البطاقات المدنية لكل المستفيدين الفعليين (حتى لو مو شركاء أو مدراء) *',
      mkHolder: 'اسم المستفيد بالإنجليزي كما في الحساب البنكي *', mkSocial: 'حساب إنستغرام أو موقع مطابق للنشاط *',
      mkAvg: 'متوسط الفاتورة الشهرية (د.ك) *', mkMax: 'أعلى عدد طلبات تقريبي بالشهر *', mkMin: 'أقل عدد طلبات تقريبي بالشهر *',
      mkSave: 'حفظ الملف', mkSaved: 'تم حفظ ملف MyFatoorah.', mkErrSave: 'تعذّر الحفظ. تأكد من الملفات (حتى 10MB) وحاول مرة ثانية.',
      mkMissing: 'باقي لإكمال الملف:', mkComplete: '✓ الملف مكتمل. اقرأ العقد ووقّعه.', mkUploaded: 'مرفوع', mkFiles: '{n} ملف', mkView: 'عرض',
      mkSignSec: 'عقد الأطراف الثلاثة', mkSignFirst: 'أكمل الملف واحفظه أول، بعدها تقدر توقّع.', mkErrKyc: 'أكمل ملف MyFatoorah قبل التوقيع.',
      m_form: 'نوع الكيان والبيانات', m_holder_name_en: 'اسم المستفيد بالإنجليزي', m_social: 'إنستغرام أو موقع', m_estimates: 'متوسط الفاتورة وعدد الطلبات',
      mkZip: '📦 تحميل ملف MyFatoorah كامل (كل المستندات + العقد + البيانات)', mkZipBusy: 'جاري تجهيز الملف…', mkZipErr: 'تعذّر تجهيز الملف كامل. حاول مرة ثانية.', mkZipMissing: 'تنبيه: الملف ناقص، بيتجهّز بالموجود.', mkAdminTitle: 'ملف MyFatoorah للمكتب', mkTicket: 'نص طلب تسجيل البيانات البنكية (MyFatoorah ← اتصل بنا ← تفعيل حساب)', mkCopy: 'نسخ', mkCopied: 'تم النسخ', mkNoFile: 'المكتب لم يبدأ الملف بعد.',
    },
    en: {
      mkTitle: 'MyFatoorah file & tripartite agreement', mkSub: 'MyFatoorah needs these details and documents to approve your agency and pay your share automatically. Documents you uploaded at registration are reused.',
      mkType: 'Entity type', mk_establishment: 'Sole establishment', mk_company: 'Company',
      mkOnFile: 'Documents on file from registration', mkMissingReg: 'Missing from registration — update it on "My documents"',
      d_license: 'Commercial licence', d_signature: 'Signature authorisation', d_civil_id: 'Owner civil ID', d_iban_cert: 'Bank proof showing holder name and IBAN',
      d_extract: 'Recent extract showing the beneficial owner *', d_owner_civil: 'Owner civil ID *',
      d_manager_civil: 'Company manager civil ID (even if not a partner) *', d_partners_civil: 'Civil IDs of partners owning 25% or more *',
      d_partner_company_docs: 'Partner company documents (if a partner is a company)', d_ubo_civil: 'Civil IDs of all beneficial owners (even if not partners or managers) *',
      mkHolder: 'Beneficiary name in English as on the bank account *', mkSocial: 'Instagram or website matching the activity *',
      mkAvg: 'Average monthly invoice (KWD) *', mkMax: 'Approx. highest orders per month *', mkMin: 'Approx. lowest orders per month *',
      mkSave: 'Save file', mkSaved: 'MyFatoorah file saved.', mkErrSave: 'Could not save. Check the files (up to 10MB) and try again.',
      mkMissing: 'Still needed:', mkComplete: '✓ File complete. Read the agreement and sign it.', mkUploaded: 'Uploaded', mkFiles: '{n} file(s)', mkView: 'View',
      mkSignSec: 'Tripartite agreement', mkSignFirst: 'Complete and save the file first, then you can sign.', mkErrKyc: 'Complete the MyFatoorah file before signing.',
      m_form: 'Entity type and details', m_holder_name_en: 'Beneficiary name in English', m_social: 'Instagram or website', m_estimates: 'Average invoice and order counts',
      mkZip: '📦 Download the full MyFatoorah file (all documents + agreement + data)', mkZipBusy: 'Preparing the file…', mkZipErr: 'Could not prepare the full file. Please try again.', mkZipMissing: 'Note: the file is incomplete; it will include what is available.', mkAdminTitle: 'Agency MyFatoorah file', mkTicket: 'Bank details request text (MyFatoorah → Contact us → Account activation)', mkCopy: 'Copy', mkCopied: 'Copied', mkNoFile: 'The agency has not started the file yet.',
    },
  };
  Object.keys(STR).forEach((l) => Object.assign(ctx.STR[l], STR[l]));

  const REG = ['license', 'signature', 'civil_id', 'iban_cert'];
  const SINGLE = { establishment: ['extract', 'owner_civil'], company: ['extract', 'manager_civil'] };
  const MULTI = { establishment: [], company: ['partners_civil', 'ubo_civil', 'partner_company_docs'] };
  const mLabel = (k) => t('m_' + k) !== 'm_' + k ? t('m_' + k) : t('d_' + k).replace(' *', '');

  async function openDoc(path) {
    const { data, error } = await sb.storage.from('partner-docs').createSignedUrl(path, 300);
    if (error || !data?.signedUrl) return toast(t('errGeneric'));
    window.open(data.signedUrl, '_blank', 'noopener');
  }
  async function load(agencyId) {
    const [k, a, m] = await Promise.all([
      sb.from('agency_mf_kyc').select('*').eq('agency_id', agencyId).maybeSingle(),
      sb.from('partner_applications').select('docs, instagram, company_name, iban, account_holder').eq('agency_id', agencyId).maybeSingle(),
      sb.rpc('agency_mf_kyc_missing', { p_agency: agencyId }),
    ]);
    if (k.error || a.error || m.error) return null;
    return { k: k.data, app: a.data || {}, missing: m.data || [] };
  }
  const docLinks = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((p, i) => `<button class="btn ghost small" type="button" data-mkview="${esc(p)}">📄 ${esc(t('mkView'))}${Array.isArray(v) ? ' ' + (i + 1) : ''}</button>`).join(' ');
  const regBlock = (app, type) => `<div class="card" style="margin-bottom:12px"><b>${esc(t('mkOnFile'))}</b>
    ${REG.filter((r) => !(r === 'civil_id' && type === 'company')).map((r) => `<div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap">${(app.docs || {})[r] ? '✅' : '⚠️'} ${esc(t('d_' + r))} ${(app.docs || {})[r] ? docLinks(app.docs[r]) : `<span class="muted">${esc(t('mkMissingReg'))}</span>`}</div>`).join('')}</div>`;

  async function viewMf() {
    const ag = state.agency;
    const L = await load(ag.id);
    if (!L) return shell('mf', `<p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const k = L.k || { entity_type: 'establishment', docs: {} }, d = k.docs || {};
    const type = k.entity_type;
    const fileRow = (key, multi) => `<label>${esc(t('d_' + key))}
      <input type="file" data-mk="${key}" ${multi ? 'multiple' : ''} accept=".pdf,.jpg,.jpeg,.png">
      ${d[key] && (!multi || d[key].length) ? `<div class="row" style="gap:6px;margin-top:4px;flex-wrap:wrap"><span class="badge good">✓ ${esc(multi ? t('mkFiles', { n: d[key].length }) : t('mkUploaded'))}</span>${docLinks(d[key])}</div>` : ''}</label>`;
    const signed = state.mf?.signedAt;
    const missingHtml = L.missing.length ? `<div class="notice info"><b>${esc(t('mkMissing'))}</b> ${L.missing.map((m) => esc(mLabel(m))).join('، ')}</div>` : `<div class="notice good">${esc(t('mkComplete'))}</div>`;
    shell('mf', `<div class="top"><div><h1>${esc(t('mkTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(t('mkSub'))}</p></div></div>
      ${missingHtml}
      <form id="mkForm" class="card" style="display:grid;gap:12px">
        <label>${esc(t('mkType'))}
          <select name="entity_type">${['establishment', 'company'].map((x) => `<option value="${x}" ${type === x ? 'selected' : ''}>${esc(t('mk_' + x))}</option>`).join('')}</select></label>
        ${regBlock(L.app, type)}
        ${SINGLE[type].filter((x) => !(x === 'owner_civil' && (L.app.docs || {}).civil_id)).map((x) => fileRow(x, false)).join('')}
        ${MULTI[type].map((x) => fileRow(x, true)).join('')}
        <label>${esc(t('mkHolder'))}<input name="holder_name_en" dir="ltr" maxlength="120" value="${esc(k.holder_name_en || L.app.account_holder || '')}"></label>
        <label>${esc(t('mkSocial'))}<input name="social" dir="ltr" maxlength="200" value="${esc(k.social || L.app.instagram || '')}"></label>
        <div class="row" style="gap:10px;flex-wrap:wrap">
          <label style="flex:1;min-width:160px">${esc(t('mkAvg'))}<input name="avg_invoice" type="number" min="0" step="0.001" dir="ltr" value="${esc(k.avg_invoice ?? '')}"></label>
          <label style="flex:1;min-width:160px">${esc(t('mkMax'))}<input name="max_orders" type="number" min="0" step="1" dir="ltr" value="${esc(k.max_orders ?? '')}"></label>
          <label style="flex:1;min-width:160px">${esc(t('mkMin'))}<input name="min_orders" type="number" min="0" step="1" dir="ltr" value="${esc(k.min_orders ?? '')}"></label>
        </div>
        <div class="err" id="mkErr" hidden></div>
        <button class="btn" type="submit">${esc(t('mkSave'))}</button>
      </form>
      <div class="card" style="margin-top:14px;display:grid;gap:10px">
        <b>${esc(t('mkSignSec'))}</b>
        <div><button class="btn ghost small" type="button" data-tri-doc="${esc(ag.id)}">📄 ${esc(t('mfDoc'))}</button></div>
        ${signed ? `<div class="notice good">${esc(t('mfWait', { d: fmtDate(signed) }))}</div>`
          : L.missing.length ? `<p class="muted" style="margin:0">${esc(t('mkSignFirst'))}</p>`
          : `<div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
              <input id="mfSigner" placeholder="${esc(t('mfSigner'))}" maxlength="120" style="flex:1;min-width:200px">
              <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="mfAgree"> ${esc(t('mfAgree'))}</label>
              <button class="btn" type="button" data-mf-sign>${esc(t('mfSignBtn'))}</button></div><div class="err" id="mfErr" hidden></div>`}
      </div>`);
    document.querySelectorAll('[data-mkview]').forEach((b) => (b.onclick = () => openDoc(b.dataset.mkview)));
    const f = document.getElementById('mkForm');
    f.entity_type.onchange = async () => {
      const { error } = await sb.from('agency_mf_kyc').upsert({ agency_id: ag.id, entity_type: f.entity_type.value, docs: d, updated_at: new Date().toISOString() });
      if (error) { toast(t('mkErrSave')); return; }
      viewMf();
    };
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const err = document.getElementById('mkErr'); err.hidden = true;
      const btn = f.querySelector('[type=submit]'); btn.disabled = true;
      try {
        const nd = { ...d };
        for (const inp of f.querySelectorAll('input[data-mk]')) {
          const files = [...(inp.files || [])];
          if (!files.length) continue;
          const paths = [];
          for (const [i, file] of files.entries()) {
            if (file.size > 10 * 1024 * 1024) throw new Error('big');
            const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '');
            const path = `${state.session.user.id}/mf-${inp.dataset.mk}-${Date.now()}-${i}.${ext}`;
            const up = await sb.storage.from('partner-docs').upload(path, file, { contentType: file.type });
            if (up.error) throw up.error;
            paths.push(path);
          }
          nd[inp.dataset.mk] = inp.multiple ? [...(Array.isArray(d[inp.dataset.mk]) ? d[inp.dataset.mk] : []), ...paths] : paths[0];
        }
        const num = (v) => (String(v).trim() === '' ? null : Number(v));
        const { error } = await sb.from('agency_mf_kyc').upsert({
          agency_id: ag.id, entity_type: f.entity_type.value, docs: nd,
          holder_name_en: f.holder_name_en.value.trim() || null, social: f.social.value.trim() || null,
          avg_invoice: num(f.avg_invoice.value), max_orders: num(f.max_orders.value), min_orders: num(f.min_orders.value),
          updated_at: new Date().toISOString(),
        });
        if (error) throw error;
        toast(t('mkSaved'));
        viewMf();
      } catch {
        err.textContent = t('mkErrSave'); err.hidden = false; btn.disabled = false;
      }
    };
  }

  async function viewMfAdmin(agencyId) {
    const [L, { data: ag }] = await Promise.all([load(agencyId), sb.from('agencies').select('name, mf_supplier_code').eq('id', agencyId).maybeSingle()]);
    if (!L) return shell('payouts', `<p class="notice bad">${esc(t('errGeneric'))}</p>`);
    const k = L.k;
    if (!k) return shell('payouts', `<h1>${esc(t('mkAdminTitle'))}</h1><p class="muted">${esc(ag?.name || '')}</p><p class="notice info">${esc(t('mkNoFile'))}</p>`);
    const d = k.docs || {};
    const ticket = `يرجى تسجيل البيانات البنكية للمورد رقم: ${ag?.mf_supplier_code || '…'}\nاسم المورد: ${ag?.name || ''}\nاسم المستفيد باللغة الإنجليزية: ${k.holder_name_en || ''}\nالآيبان: ${L.app.iban || ''}`;
    const all = [...SINGLE[k.entity_type], ...MULTI[k.entity_type]];
    shell('payouts', `<div class="top"><div><h1>${esc(t('mkAdminTitle'))}</h1><p class="muted" style="margin:4px 0 0">${esc(ag?.name || '')} · ${esc(t('mk_' + k.entity_type))}</p></div></div>
      ${L.missing.length ? `<div class="notice info"><b>${esc(t('mkMissing'))}</b> ${L.missing.map((m) => esc(mLabel(m))).join('، ')}</div>` : `<div class="notice good">✓</div>`}
      ${regBlock(L.app, k.entity_type)}
      <div class="card" style="display:grid;gap:8px;margin-bottom:12px">
        ${all.map((x) => `<div class="row" style="gap:8px;flex-wrap:wrap">${d[x] && (!Array.isArray(d[x]) || d[x].length) ? '✅' : '—'} ${esc(t('d_' + x).replace(' *', ''))} ${docLinks(d[x])}</div>`).join('')}
        <div>${esc(t('mkHolder').replace(' *', ''))}: <b dir="ltr">${esc(k.holder_name_en || '')}</b></div>
        <div>${esc(t('mkSocial').replace(' *', ''))}: <span dir="ltr">${esc(k.social || '')}</span></div>
        <div>${esc(t('mkAvg').replace(' *', ''))}: <b>${esc(k.avg_invoice ?? '')}</b> · ${esc(t('mkMax').replace(' *', ''))}: <b>${esc(k.max_orders ?? '')}</b> · ${esc(t('mkMin').replace(' *', ''))}: <b>${esc(k.min_orders ?? '')}</b></div>
        <div><button class="btn ghost small" type="button" data-tri-doc="${esc(agencyId)}">📄 ${esc(t('poTriDoc'))}</button></div>
      </div>
      <div class="card" style="margin-bottom:12px"><button class="btn" type="button" id="mkZip">${esc(t('mkZip'))}</button></div>
      <div class="card"><b>${esc(t('mkTicket'))}</b><pre id="mkTicket" style="white-space:pre-wrap;direction:rtl;margin:8px 0">${esc(ticket)}</pre>
        <button class="btn ghost small" type="button" id="mkCopy">${esc(t('mkCopy'))}</button></div>`);
    document.querySelectorAll('[data-mkview]').forEach((b) => (b.onclick = () => openDoc(b.dataset.mkview)));
    document.getElementById('mkZip').onclick = async (ev) => {
      const b = ev.currentTarget; b.disabled = true; toast(L.missing.length ? t('mkZipMissing') : t('mkZipBusy'));
      try {
        const JSZip = await loadZip(); const zip = new JSZip();
        const safe = (x) => String(x || '').replace(/[^\w\u0600-\u06FF-]+/g, '_').slice(0, 60);
        const add = async (folder, label, path, i) => {
          const { data: blob, error } = await sb.storage.from('partner-docs').download(path);
          if (error || !blob) throw new Error('doc');
          const ext = (path.split('.').pop() || 'pdf').toLowerCase();
          zip.file(`${folder}/${safe(label)}${i != null ? '-' + (i + 1) : ''}.${ext}`, blob);
        };
        const reg = L.app.docs || {};
        for (const r of REG) if (reg[r] && !(r === 'civil_id' && k.entity_type === 'company')) await add('01-مستندات التسجيل', t('d_' + r), reg[r]);
        for (const x of all) {
          const v = d[x]; if (!v) continue;
          if (Array.isArray(v)) { for (const [i, p] of v.entries()) await add('02-مستندات MyFatoorah', t('d_' + x).replace(' *', ''), p, i); }
          else await add('02-مستندات MyFatoorah', t('d_' + x).replace(' *', ''), v);
        }
        const tri = await buildTripartite(sb, agencyId);
        if (tri.error) throw new Error('tri');
        zip.file('03-العقد الثلاثي/' + tri.name, tri.blob);
        const sheet = [
          `ملف المورد لدى MyFatoorah — ${ag?.name || ''}`, '',
          `نوع الكيان: ${t('mk_' + k.entity_type)}`,
          `رقم المورد: ${ag?.mf_supplier_code || '—'}`,
          `اسم المستفيد بالإنجليزي: ${k.holder_name_en || ''}`,
          `الآيبان: ${L.app.iban || ''}`,
          `السوشال ميديا / الموقع: ${k.social || ''}`,
          `متوسط الفاتورة الشهرية (د.ك): ${k.avg_invoice ?? ''}`,
          `أعلى عدد طلبات تقريبي بالشهر: ${k.max_orders ?? ''}`,
          `أقل عدد طلبات تقريبي بالشهر: ${k.min_orders ?? ''}`,
          L.missing.length ? `ناقص: ${L.missing.map(mLabel).join('، ')}` : 'الملف مكتمل.', '',
          'نص طلب تسجيل البيانات البنكية:', ticket,
        ].join('\r\n');
        zip.file('00-بيانات المورد.txt', '\ufeff' + sheet);
        const out = await zip.generateAsync({ type: 'blob' });
        saveBlob(out, `MyFatoorah-${safe(ag?.name || 'agency')}.zip`);
      } catch { toast(t('mkZipErr')); }
      b.disabled = false;
    };
    document.getElementById('mkCopy').onclick = async () => { try { await navigator.clipboard.writeText(ticket); toast(t('mkCopied')); } catch { toast(t('errGeneric')); } };
  }

  return { viewMf, viewMfAdmin };
}
