// Static generation for public routes (GitHub Pages friendly).
// For every public route in both languages we write dist/<lang>/<route>/index.html containing the built SPA shell,
// per-page <title>/description/canonical/hreflang/Open Graph, JSON-LD (HowTo + FAQ) and crawlable body text.
// The SPA then takes over on load. Also writes 404.html (SPA fallback), sitemap.xml and robots.txt.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const site = (process.env.SITE_URL || `http://localhost:4173${base}`).replace(/\/?$/, '/');
const seed = JSON.parse(readFileSync('src/data/seed.json', 'utf8'));
// SEO must cover the LIVE catalogue (309 services), not only the bundled seed (50).
// Fetch published categories/services from Supabase at build time; fall back to seed offline.
let catalog = seed;
try {
  const url0 = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  if (url0 && key) {
    const h = { apikey: key, Authorization: `Bearer ${key}` };
    const [cr, sr] = await Promise.all([
      fetch(`${url0}/rest/v1/categories?select=*&order=position`, { headers: h }),
      fetch(`${url0}/rest/v1/services?select=*&published=eq.true&order=title_en`, { headers: h }),
    ]);
    if (cr.ok && sr.ok) {
      const cats = await cr.json(), svcs = await sr.json();
      if (cats.length && svcs.length) {
        const slugById = new Map(cats.map((c) => [c.id, c.slug]));
        catalog = { categories: cats, services: svcs.map((x) => ({ ...x, category: slugById.get(x.category_id) || '' })) };
        console.log(`postbuild: live catalogue ${cats.length} categories, ${svcs.length} services`);
      }
    }
  }
} catch (e) { console.warn('postbuild: live catalogue fetch failed, using seed', e.message); }
const OG_IMAGE = 'https://images.pexels.com/photos/29678689/pexels-photo-29678689.jpeg?auto=compress&cs=tinysrgb&w=1200';
const shell = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const T = {
  ar: { brand: 'دليلك', home: 'دليلك الحكومي – دليل الخدمات الحكومية المصرية', homeDesc: 'دليلك: الأوراق المطلوبة والخطوات والرسوم وأماكن التقديم للخدمات الحكومية المصرية وغير الحكومية، عشان تخلص خدمتك من أول زيارة ومن غير زحمة.', services: 'كل الخدمات', servicesDesc: 'ابحث في كل الخدمات الحكومية وغير الحكومية في مصر: الأوراق المطلوبة والخطوات والرسوم ومدة التنفيذ وأماكن التقديم والروابط الرسمية.', disc: 'موقع إرشادي وليس موقعًا حكوميًا. تأكد من الجهة الرسمية.', docs: 'المستندات المطلوبة', steps: 'الخطوات', fees: 'الرسوم', dur: 'المدة', loc: 'مكان التقديم', cat: 'الخدمات في قسم', about: 'عن دليلك', privacy: 'سياسة الخصوصية', terms: 'الشروط وإخلاء المسؤولية', contact: 'تواصل معنا' },
  en: { brand: 'Dalilak', home: 'Dalilak – Egyptian Government Services Guide', homeDesc: 'Dalilak: required documents, steps, fees and where to apply for Egyptian government and private services, so you finish from the first visit.', services: 'All services', servicesDesc: 'Search all Egyptian government and private services: required documents, steps, fees, duration, where to apply and official links.', disc: 'Informational guide, not a government website. Confirm with the official source.', docs: 'Required documents', steps: 'Steps', fees: 'Fees', dur: 'Duration', loc: 'Where to apply', cat: 'Services in', about: 'About Dalilak', privacy: 'Privacy Policy', terms: 'Terms & Disclaimer', contact: 'Contact' },
};
const pages = []; // {lang, path, title, desc, body, ld}
for (const lang of ['ar', 'en']) {
  const t = T[lang], k = (o, f) => o[`${f}_${lang}`];
  const CORE = [['national-id-new', 'استخراج بطاقة الرقم القومي لأول مرة', 'Get a national ID card for the first time'], ['passport-new', 'استخراج جواز سفر جديد', 'Get a new passport'], ['criminal-record', 'استخراج صحيفة الحالة الجنائية (فيش وتشبيه)', 'Get a criminal record certificate'], ['birth-certificate', 'استخراج شهادة ميلاد مميكنة', 'Get a computerised birth certificate'], ['drivers-license-renew', 'تجديد رخصة القيادة', 'Renew a driving licence'], ['takaful-karama-apply', 'التقديم في معاش تكافل وكرامة', 'Apply for Takaful and Karama']]; const pop = CORE.map(([slug, title_ar, title_en]) => catalog.services.find((x) => x.slug === slug) || { slug, title_ar, title_en }); const HOME_ARTICLES = [['national-id-documents', 'الأوراق المطلوبة لاستخراج بطاقة الرقم القومي', 'Documents needed for a national ID card'], ['passport-fees-egypt', 'رسوم استخراج جواز السفر في مصر', 'Passport fees in Egypt'], ['criminal-record-fish', 'الأوراق المطلوبة لاستخراج الفيش والتشبيه', 'Documents needed for a criminal record certificate'], ['birth-certificate-egypt', 'شهادة الميلاد المميكنة في مصر', 'Computerised birth certificate in Egypt'], ['driving-licence-renewal', 'تجديد رخصة القيادة في مصر', 'Driving licence renewal in Egypt'], ['takaful-karama', 'معاش تكافل وكرامة: الشروط وطريقة التقديم', 'Takaful and Karama: eligibility and how to apply']];   pages.push({ lang, path: '', title: t.home, desc: t.homeDesc, ld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: t.brand, alternateName: lang === 'ar' ? 'Dalilak' : 'دليلك', url: `${site}${lang}/`, inLanguage: lang === 'ar' ? 'ar-EG' : 'en', description: t.homeDesc, publisher: { '@type': 'Organization', name: t.brand, url: `${site}${lang}/` } }], body: `<h1>${esc(t.home)}</h1><p>${esc(t.homeDesc)}</p><h2>${lang === 'ar' ? 'الأوراق المطلوبة والخطوات والرسوم' : 'Required documents, steps and fees'}</h2><ul>${pop.map((s) => `<li><a href="${base}${lang}/services/${s.slug}/">${esc(k(s, 'title'))}</a></li>`).join('')}</ul><h2>${lang === 'ar' ? 'أقسام الخدمات' : 'Service categories'}</h2><ul>${catalog.categories.map((c) => `<li><a href="${base}${lang}/category/${c.slug}/">${esc(k(c, 'title'))}</a></li>`).join('')}</ul><h2>${lang === 'ar' ? 'أدلة ومقالات: الأوراق المطلوبة والخطوات والرسوم' : 'Guides and articles: required documents, steps and fees'}</h2><ul>${HOME_ARTICLES.map(([slug, a, e]) => `<li><a href="${base}${lang}/articles/${slug}/">${esc(lang === 'ar' ? a : e)}</a></li>`).join('')}</ul><p><a href="${base}${lang}/guides/">${lang === 'ar' ? 'كل الأدلة' : 'All guides'}</a> · <a href="${base}${lang}/articles/">${lang === 'ar' ? 'كل المقالات' : 'All articles'}</a> · <a href="${base}${lang}/services/">${esc(t.services)}</a> · <a href="${base}${lang}/articles/">${lang === 'ar' ? 'مقالات' : 'Articles'}</a> · <a href="${base}${lang}/guides/">${lang === 'ar' ? 'أدلة موسمية' : 'Seasonal guides'}</a> · <a href="${base}${lang}/governorates/">${lang === 'ar' ? 'المحافظات' : 'Governorates'}</a></p>` });
  pages.push({ lang, path: 'services', title: `${t.services} | ${t.brand}`, desc: t.servicesDesc, body: `<h1>${esc(t.services)}</h1><ul>${catalog.services.map((s) => `<li><a href="${base}${lang}/services/${s.slug}/">${esc(k(s, 'title'))}</a></li>`).join('')}</ul>` });
  for (const [p, key] of [['about', 'about'], ['privacy', 'privacy'], ['terms', 'terms'], ['contact', 'contact']])
    pages.push({ lang, path: p, title: `${t[key]} | ${t.brand}`, desc: t[key], body: `<h1>${esc(t[key])}</h1>` });
  // Hub pages added after the first SEO pass; they must be static + in the sitemap too,
  // otherwise Google only finds them via JS-rendered links (guides/articles/governorates/advertise).
  const hub = (path, titleAr, titleEn, descAr, descEn, links) => pages.push({ lang, path,
    title: `${lang === 'ar' ? titleAr : titleEn} | ${t.brand}`, desc: lang === 'ar' ? descAr : descEn,
    body: `<h1>${esc(lang === 'ar' ? titleAr : titleEn)}</h1><p>${esc(lang === 'ar' ? descAr : descEn)}</p><ul>${links.map(([p, a, e]) => `<li><a href="${base}${lang}/${p}${p.includes('?') ? '' : '/'}">${esc(lang === 'ar' ? a : e)}</a></li>`).join('')}</ul>` });
  hub('guides', 'أدلة موسمية', 'Seasonal guides', 'أدلة دليلك الموسمية: تنسيق الجامعات، قرعة الحج، التقديم للمدارس، تجديد الرخص.', 'Dalilak seasonal guides: university coordination, Hajj lottery, school admission, licence renewal.',
    [['services?q=تنسيق', 'دليل تنسيق الجامعات', 'University coordination guide'], ['services?q=حج', 'دليل قرعة الحج', 'Hajj lottery guide'], ['services?q=مدارس', 'دليل التقديم للمدارس', 'School admissions guide'], ['services?q=ضرائب', 'دليل موسم الضرائب', 'Tax season guide'], ['services?q=رخصة', 'دليل تجديد الرخص', 'Licence renewal guide'], ['services?q=تموين', 'دليل دعم التموين', 'Ration support guide'], ['services', 'كل الخدمات', 'All services']]);
  const ARTICLES = [
    ['passport-fees-egypt', 'رسوم جواز السفر في مصر 2026', 'Egypt passport fees', 'رسوم استخراج وتجديد جواز السفر المصري 2026 والأوراق المطلوبة وخطوات التقديم وأماكن استخراج الجواز، عشان تخلص من أول زيارة.', 'Egyptian passport fees 2026: required documents, steps and where to apply for a new or renewed passport.', 'passport-new', 'الأوراق المطلوبة لاستخراج جواز سفر جديد', 'Documents for a new passport'],
    ['national-id-documents', 'أوراق استخراج وتجديد بطاقة الرقم القومي', 'National ID documents', 'الأوراق المطلوبة لاستخراج وتجديد بطاقة الرقم القومي وخطوات التقديم والرسوم وأماكن استخراج البطاقة في مصر.', 'Documents required to issue or renew the Egyptian national ID card, steps, fees and where to apply.', 'national-id-new', 'الأوراق المطلوبة لاستخراج بطاقة الرقم القومي', 'Documents for a new national ID'],
    ['criminal-record-fish', 'ازاي تطلع فيش وتشبيه؟', 'Criminal record certificate', 'ازاي تطلع فيش وتشبيه (صحيفة الحالة الجنائية)؟ الأوراق المطلوبة والخطوات والرسوم وأماكن استخراج الفيش في مصر.', 'How to get an Egyptian criminal record certificate: required documents, steps, fees and where to apply.', 'criminal-record', 'الأوراق المطلوبة لاستخراج فيش وتشبيه', 'Documents for a criminal record certificate'],
    ['birth-certificate-egypt', 'استخراج شهادة ميلاد كمبيوتر', 'Birth certificate', 'الأوراق المطلوبة لاستخراج شهادة ميلاد كمبيوتر وخطوات التقديم والرسوم وأماكن استخراج شهادة الميلاد في مصر.', 'Documents required for an Egyptian computerised birth certificate, steps, fees and where to apply.', 'birth-certificate', 'الأوراق المطلوبة لاستخراج شهادة ميلاد كمبيوتر', 'Documents for a birth certificate'],
    ['driving-licence-renewal', 'تجديد رخصة القيادة: الأوراق والخطوات', 'Driving licence renewal', 'تجديد رخصة القيادة في مصر: الأوراق المطلوبة والخطوات والرسوم ووحدات المرور، عشان تجدد رخصتك من أول زيارة.', 'Renewing an Egyptian driving licence: required documents, steps, fees and traffic units.', 'drivers-license-renew', 'الأوراق المطلوبة لتجديد رخصة القيادة', 'Documents to renew a driving licence'],
    ['takaful-karama', 'التقديم في تكافل وكرامة', 'Takaful and Karama', 'التقديم في تكافل وكرامة: شروط الاستحقاق والأوراق المطلوبة وخطوات التقديم والاستعلام عن نتيجة الطلب.', 'Applying for Takaful and Karama: eligibility, required documents, application steps and how to check your result.', 'takaful-karama-apply', 'الأوراق المطلوبة للتقديم في تكافل وكرامة', 'Documents to apply for Takaful and Karama'],
  ];
  hub('articles', 'مقالات دليلك', 'Dalilak articles', 'مقالات عن أوراق ورسوم وخطوات أهم الخدمات الحكومية في مصر.', 'Articles on documents, fees and steps for key Egyptian government services.',
    ARTICLES.map(([s, a, e]) => [`articles/${s}`, a, e]));
  for (const [s, a, e, da, de, svc, sa, se] of ARTICLES)
    pages.push({ lang, path: `articles/${s}`, title: `${lang === 'ar' ? a : e} | ${t.brand}`, desc: lang === 'ar' ? da : de,
      ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: lang === 'ar' ? a : e, description: lang === 'ar' ? da : de, inLanguage: lang, author: { '@type': 'Organization', name: t.brand }, publisher: { '@type': 'Organization', name: t.brand } }],
      body: `<h1>${esc(lang === 'ar' ? a : e)}</h1><p>${esc(lang === 'ar' ? da : de)}</p><p><a href="${base}${lang}/services/${svc}/">${esc(lang === 'ar' ? sa : se)}</a></p><p><a href="${base}${lang}/articles/">${esc(lang === 'ar' ? 'مقالات دليلك' : 'Dalilak articles')}</a> · <a href="${base}${lang}/services/">${esc(t.services)}</a></p>` });
  const GOVS = [['cairo','القاهرة','Cairo'],['giza','الجيزة','Giza'],['alexandria','الإسكندرية','Alexandria'],['dakahlia','الدقهلية','Dakahlia'],['red-sea','البحر الأحمر','Red Sea'],['beheira','البحيرة','Beheira'],['faiyum','الفيوم','Faiyum'],['gharbia','الغربية','Gharbia'],['ismailia','الإسماعيلية','Ismailia'],['menofia','المنوفية','Menofia'],['minya','المنيا','Minya'],['qalyubia','القليوبية','Qalyubia'],['new-valley','الوادي الجديد','New Valley'],['suez','السويس','Suez'],['aswan','أسوان','Aswan'],['asyut','أسيوط','Asyut'],['beni-suef','بني سويف','Beni Suef'],['port-said','بورسعيد','Port Said'],['damietta','دمياط','Damietta'],['sharqia','الشرقية','Sharqia'],['south-sinai','جنوب سيناء','South Sinai'],['kafr-el-sheikh','كفر الشيخ','Kafr El Sheikh'],['matrouh','مطروح','Matrouh'],['luxor','الأقصر','Luxor'],['qena','قنا','Qena'],['north-sinai','شمال سيناء','North Sinai'],['sohag','سوهاج','Sohag']];
  hub('governorates', 'خدمات المحافظات', 'Governorate services', 'خدمات حكومية في كل محافظات مصر بالأوراق والخطوات والرسوم.', 'Government services in every Egyptian governorate.',
    GOVS.map(([s, a, e]) => [`governorates/${s}`, a, e]));
  for (const [s, a, e] of GOVS)
    pages.push({ lang, path: `governorates/${s}`, title: lang === 'ar' ? `خدمات ${a} | ${t.brand}` : `${e} services | ${t.brand}`,
      desc: lang === 'ar' ? `أوراق وخطوات ورسوم الخدمات الحكومية في محافظة ${a}.` : `Documents, steps and fees for government services in ${e}.`,
      body: `<h1>${esc(lang === 'ar' ? `خدمات محافظة ${a}` : `${e} services`)}</h1><p><a href="${base}${lang}/services/">${esc(t.services)}</a></p>` });
  hub('advertise', 'أعلن معنا', 'Advertise with us', 'مساحات إعلانية على دليلك، دليل الخدمات الحكومية المصرية.', 'Advertising spaces on Dalilak, the Egyptian government services guide.', []);
  for (const c of catalog.categories) {
    const list = catalog.services.filter((s) => s.category === c.slug);
    pages.push({ lang, path: `category/${c.slug}`, title: lang === 'ar' ? `${k(c, 'title')} في مصر – الأوراق المطلوبة والخطوات والرسوم | ${t.brand}` : `${k(c, 'title')} in Egypt – required documents, steps and fees | ${t.brand}`, desc: lang === 'ar' ? `${k(c, 'desc')} — الأوراق المطلوبة والخطوات والرسوم وأماكن التقديم لخدمات ${k(c, 'title')} في مصر على دليلك.` : `${k(c, 'desc')} — Required documents, steps, fees and where to apply for ${k(c, 'title')} services in Egypt on Dalilak.`,
      body: `<h1>${esc(k(c, 'title'))}</h1><p>${esc(k(c, 'desc'))}</p><ul>${list.map((s) => `<li><a href="${base}${lang}/services/${s.slug}/">${esc(k(s, 'title'))}</a></li>`).join('')}</ul>` });
  }
  for (const s of catalog.services) {
    const docs = s.documents.map((d) => d[lang]), steps = s.steps.map((d) => d[lang]);
    const cat = catalog.categories.find((c) => c.slug === s.category); const related = catalog.services.filter((x) => x.category === s.category && x.slug !== s.slug).sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0)).slice(0, 6); const ld = [
      { '@context': 'https://schema.org', '@type': 'HowTo', name: k(s, 'title'), description: k(s, 'summary'), inLanguage: lang,
        step: steps.map((n, i) => ({ '@type': 'HowToStep', position: i + 1, name: n })), supply: docs.map((n) => ({ '@type': 'HowToSupply', name: n })) },
      { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang, mainEntity: [
        [`${t.docs}`, docs.join(lang === 'ar' ? '، ' : ', ')], [t.fees, k(s, 'fees')], [t.dur, k(s, 'duration')], [t.loc, k(s, 'location')],
      ].filter((x, i) => x[1] && (i === 0 || i === 3 || /[0-9\u0660-\u0669]|free|same day|immediately|مجاني|بدون رسوم|فوري|في نفس اليوم/i.test(x[1]))).map(([q, a]) => ({ '@type': 'Question', name: `${k(s, 'title')}: ${q}`, acceptedAnswer: { '@type': 'Answer', text: a } })) }, { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: t.brand, item: `${site}${lang}/` }, ...(cat ? [{ '@type': 'ListItem', position: 2, name: k(cat, 'title'), item: `${site}${lang}/category/${cat.slug}/` }] : []), { '@type': 'ListItem', position: cat ? 3 : 2, name: k(s, 'title'), item: `${site}${lang}/services/${s.slug}/` }, ] },
    ];
    pages.push({ lang, path: `services/${s.slug}`, lastmod: (s.updated_at || s.last_verified || '').slice(0,10), title: lang === 'ar' ? `${k(s, 'title')} – الأوراق المطلوبة والخطوات والرسوم | ${t.brand}` : `${k(s, 'title')} – Documents, Steps & Fees | ${t.brand}`, desc: `${k(s, 'summary')} ${t.disc}`.slice(0, 300), ld,
      body: `<h1>${esc(k(s, 'title'))}</h1><p>${esc(k(s, 'summary'))}</p><h2>${t.docs}</h2><ul>${docs.map((d) => `<li>${esc(d)}</li>`).join('')}</ul><h2>${t.steps}</h2><ol>${steps.map((d) => `<li>${esc(d)}</li>`).join('')}</ol><h2>${t.fees}</h2><p>${esc(k(s, 'fees'))}</p><h2>${t.dur}</h2><p>${esc(k(s, 'duration'))}</p><h2>${t.loc}</h2><p>${esc(k(s, 'location'))}</p><p><em>${esc(t.disc)}</em></p>${['passport-new','passport-renew'].includes(s.slug) ? `<p><a href="${base}${lang}/articles/passport-fees-egypt/">${lang === 'ar' ? 'رسوم استخراج جواز السفر' : 'Egypt passport fees'}</a></p>` : ''}${['national-id-new','national-id-renew'].includes(s.slug) ? `<p><a href="${base}${lang}/articles/national-id-documents/">${lang === 'ar' ? 'الأوراق المطلوبة لاستخراج بطاقة الرقم القومي' : 'Documents for the Egyptian national ID card'}</a></p>` : ''}${s.slug === 'criminal-record' ? `<p><a href="${base}${lang}/articles/criminal-record-fish/">${lang === 'ar' ? 'كيفية استخراج صحيفة الحالة الجنائية (الفيش)' : 'How to obtain an Egyptian criminal record certificate'}</a></p>` : ''}${related.length ? `<h2>${lang === 'ar' ? 'خدمات ذات صلة' : 'Related services'}</h2><ul>${related.map((x) => `<li><a href="${base}${lang}/services/${x.slug}/">${esc(k(x, 'title'))}</a></li>`).join('')}</ul>` : ''}${cat ? `<p><a href="${base}${lang}/category/${cat.slug}/">${esc(k(cat, 'title'))}</a></p>` : ''}` });
  }
}

const t2 = (lang) => T[lang].brand;
// GitHub Pages serves each static route as a directory index, so the slash-less form
// 301-redirects to the trailing-slash form. Canonical/hreflang/sitemap URLs must use the
// trailing slash, otherwise every sitemap URL is a redirect and canonicals mismatch the served URL.
const url = (lang, path) => `${site}${lang}/${path ? path + '/' : ''}`;
// Guard against duplicate lang+path entries (duplicate <loc> in sitemap).
const seen = new Set();
for (let i = pages.length - 1; i >= 0; i--) { const k = `${pages[i].lang}/${pages[i].path}`; if (seen.has(k)) pages.splice(i, 1); else seen.add(k); }
for (const p of pages) {
  const alts = ['ar', 'en'].map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l, p.path)}" />`).join('') + `<link rel="alternate" hreflang="x-default" href="${url('ar', p.path)}" />`;
  const head = `<title>${esc(p.title)}</title><meta name="description" content="${esc(p.desc)}" /><link rel="canonical" href="${url(p.lang, p.path)}" />${alts}` +
    `<meta name="robots" content="index,follow,max-image-preview:large" /><meta property="og:site_name" content="${t2(p.lang)}" /><meta property="og:image" content="${OG_IMAGE}" /><meta name="twitter:image" content="${OG_IMAGE}" /><meta property="og:type" content="website" /><meta property="og:title" content="${esc(p.title)}" /><meta property="og:description" content="${esc(p.desc)}" /><meta property="og:url" content="${url(p.lang, p.path)}" /><meta property="og:locale" content="${p.lang === 'ar' ? 'ar_EG' : 'en_US'}" /><meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${esc(p.title)}" /><meta name="twitter:description" content="${esc(p.desc)}" />` +
    (p.ld ? `<script type="application/ld+json" id="ld-json">${JSON.stringify(p.ld).replace(/</g, '\\u003c')}</script>` : '');
  let html = shell
    .replace(/<title>.*?<\/title>/s, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `${head}</head>`)
    .replace(/<html lang="ar" dir="rtl">/, `<html lang="${p.lang}" dir="${p.lang === 'ar' ? 'rtl' : 'ltr'}">`)
    .replace('<div id="root"></div>', `<div id="root"><main>${p.body}</main></div>`);
  const dir = join(dist, p.lang, p.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

copyFileSync(join(dist, 'index.html'), join(dist, '404.html')); // SPA fallback for unknown deep links / admin / auth routes
const urls = pages.map((p) => `<url><loc>${esc(url(p.lang, p.path))}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}<changefreq>${p.path === '' ? 'daily' : 'weekly'}</changefreq><priority>${p.path === '' ? '1.0' : p.path.startsWith('services/') ? '0.8' : '0.6'}</priority>${['ar', 'en'].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(url(l, p.path))}"/>`).join('')}</url>`).join('\n');
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`);
const robotsPath = join(dist, 'robots.txt');
writeFileSync(robotsPath, readFileSync(robotsPath, 'utf8').replace('__SITE_URL__', site).replace('Disallow: /admin', `Disallow: ${base}ar/admin\nDisallow: ${base}en/admin`));
console.log(`postbuild: ${pages.length} static pages, sitemap, 404.html`);
