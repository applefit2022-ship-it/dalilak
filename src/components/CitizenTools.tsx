import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../lib/catalog';
import { useLocale } from '../lib/useLocale';
import { matches, normalize } from '../lib/arabic';
import { pick, type Service } from '../lib/types';

/** Q&A assistant over Dalilak content only (colloquial search + top answers). */
export function AskDalilak() {
  const { lang, to } = useLocale();
  const { catalog } = useCatalog();
  const [q, setQ] = useState('');
  const ar = lang === 'ar';
  const query = q.trim();
  // Rank answers like the hero search — title match first, then most-requested
  // — instead of catalog order, so "عايز أطلع بطاقة" surfaces the national-ID
  // services first, not whatever mentions the word somewhere in its summary.
  const results = useMemo(() => {
    if (!query || !catalog) return [];
    const nq = normalize(query);
    return catalog.services
      .map((s) => {
        const hay = normalize([s.title_ar, s.title_en, s.summary_ar, s.summary_en, s.slug.replace(/-/g, ' ')].join(' '));
        if (!matches(hay, query)) return null;
        const title = normalize(pick(s, 'title', lang));
        const band = title.startsWith(nq) ? 0 : title.includes(nq) ? 1 : 2;
        return { s, score: band * 2 + (s.popular ? 0 : 1) };
      })
      .filter((x): x is { s: Service; score: number } => x !== null)
      .sort((a, b) => a.score - b.score || pick(a.s, 'title', lang).localeCompare(pick(b.s, 'title', lang), lang))
      .slice(0, 3)
      .map((x) => x.s);
  }, [query, catalog, lang]);
  const popular = (catalog?.services ?? []).filter((s) => s.popular).slice(0, 4);
  // Same honesty rule as the service page: placeholder fees with no figure
  // must not be presented as if they were an answer.
  const feesLine = (s: Service) => {
    const fees = pick(s, 'fees', lang);
    const placeholder = !fees || (!/\d/.test(fees) && /(تقريبي|التأكد من الجهة|approximate|official authority)/i.test(fees));
    return placeholder
      ? (ar ? 'تختلف حسب الحالة — تأكد من الجهة الرسمية' : 'Varies by case — confirm with the official authority')
      : fees;
  };
  const ga = (slug: string) => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'ask_click', { service: slug, query });
  return (
    <section className="container-page py-10" aria-labelledby="ask-dalilak-h">
      <h2 id="ask-dalilak-h" className="text-2xl font-extrabold">{ar ? 'اسأل صاحبك الخبير' : 'Ask your expert friend'}</h2>
      <p className="mt-2 text-muted">{ar ? 'اكتب سؤالك بالعامية، زي: عايز أطلع بطاقة، أو فيش وتشبيه.' : 'Ask in your own words, for example: I want to get an ID card, or a criminal record.'}</p>
      <input className="input mt-4 max-w-2xl" type="search" value={q} onChange={(e) => setQ(e.target.value)}
        placeholder={ar ? 'سؤالك إيه؟' : 'What is your question?'} aria-label={ar ? 'اسأل صاحبك الخبير' : 'Ask your expert friend'} />
      {query && (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {results.length === 0 && (
            <div className="md:col-span-3">
              <p className="text-muted">{ar ? 'مش لاقيها بالكلمة دي، جرّب كلمة أبسط وأنا معاك. أو شوف أكثر خدمات الناس بتسأل عنها:' : 'No matching service — try simpler words, or start with what people ask for most:'}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {popular.map((s) => (
                  <Link key={s.id} to={to(`/services/${s.slug}`)} className="chip py-2 no-underline" onClick={() => ga(s.slug)}>{pick(s, 'title', lang)}</Link>
                ))}
              </div>
            </div>
          )}
          {results.map((s) => (
            <article key={s.id} className="rounded-xl border border-line bg-surface p-4">
              <h3 className="font-bold">{pick(s, 'title', lang)}</h3>
              <p className="mt-1 text-sm text-muted">{pick(s, 'summary', lang)}</p>
              <p className="mt-2 text-sm"><strong>{ar ? 'الرسوم:' : 'Fees:'}</strong> {feesLine(s)}</p>
              <p className="mt-1 text-sm text-muted">{ar ? `${s.documents.length} ورقة مطلوبة` : `${s.documents.length} documents needed`}</p>
              <Link className="btn btn-ghost btn-sm mt-3 no-underline" to={to(`/services/${s.slug}`)} onClick={() => ga(s.slug)}>{ar ? 'الأوراق والخطوات' : 'Documents & steps'}</Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function feeNumbers(text: string): number[] {
  // Only amounts tied to a currency word or an explicit "+N" surcharge —
  // never bare numbers (dates/years like 2026 or day counts became bogus fees).
  const latin = text.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  const found: number[] = [];
  const patterns = [
    /(\d[\d,]*(?:\.\d+)?)\s*(?:جنيه|جنيها|EGP|LE\b)/gi,
    /(?:جنيه|EGP)\s*(\d[\d,]*(?:\.\d+)?)/gi,
    /\+\s*(\d[\d,]*(?:\.\d+)?)/g,
  ];
  for (const re of patterns) {
    for (const m of latin.matchAll(re)) found.push(parseFloat(m[1].replace(/,/g, '')));
  }
  return [...new Set(found.filter((n) => n >= 5 && n < 1000000 && !(n >= 1900 && n <= 2100)))].slice(0, 8);
}

/** Renewal reminder (local + calendar file), fee calculator, nearest office. */
export function ServiceTools({ service }: { service: Service }) {
  const { lang } = useLocale();
  const ar = lang === 'ar';
  const title = pick(service, 'title', lang);
  const fees = pick(service, 'fees', lang);
  const location = pick(service, 'location', lang);
  const nums = useMemo(() => feeNumbers(fees), [fees]);
  const [picked, setPicked] = useState<number[]>([]);
  const [gov, setGov] = useState('');
  const key = `dalilak.reminder.${service.slug}`;
  const [date, setDate] = useState(() => { try { return localStorage.getItem(key) || ''; } catch { return ''; } });
  const total = picked.reduce((a, b) => a + b, 0);
  const days = date ? Math.ceil((new Date(date).getTime() - Date.now()) / 86400000) : null;

  const saveDate = (v: string) => {
    setDate(v);
    try { v ? localStorage.setItem(key, v) : localStorage.removeItem(key); } catch { /* ignore */ }
  };
  const ics = () => {
    if (!date) return;
    const d = date.replace(/-/g, '');
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `UID:${service.slug}@dalilak`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${ar ? 'تجديد' : 'Renew'}: ${title}`, `DESCRIPTION:${window.location.href}`, 'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.download = `dalilak-${service.slug}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <section className="rv-scroll rounded-xl border border-line bg-surface p-4" aria-labelledby="tools-h">
      <h2 id="tools-h" className="text-xl">{ar ? 'أدوات تساعدك' : 'Helpful tools'}</h2>

      <div className="mt-4">
        <h3 className="font-bold">{ar ? 'تذكير بالتجديد' : 'Renewal reminder'}</h3>
        <label className="mt-2 block text-sm text-muted">{ar ? 'تاريخ انتهاء/تجديد الخدمة' : 'Expiry / renewal date'}
          <input className="input mt-1" type="date" value={date} onChange={(e) => saveDate(e.target.value)} />
        </label>
        {days !== null && <p className="mt-2 text-sm">{days >= 0 ? (ar ? `باقي ${days} يوم` : `${days} days left`) : (ar ? 'التاريخ عدى، جدد بسرعة' : 'Date passed, renew soon')}</p>}
        {date && <button type="button" className="btn btn-ghost btn-sm mt-2" onClick={ics}>{ar ? 'ضيفه لتقويم موبايلك' : 'Add to calendar'}</button>}
      </div>

      {nums.length > 0 && (
        <div className="mt-5">
          <h3 className="font-bold">{ar ? 'حاسبة الرسوم' : 'Fee calculator'}</h3>
          <p className="text-sm text-muted">{ar ? 'علّم على البنود اللي تنطبق عليك:' : 'Tick the items that apply:'}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {nums.map((n) => (
              <label key={n} className="chip cursor-pointer">
                <input type="checkbox" className="me-1" checked={picked.includes(n)}
                  onChange={(e) => setPicked(e.target.checked ? [...picked, n] : picked.filter((x) => x !== n))} />
                {n.toLocaleString(ar ? 'ar-EG' : 'en-US')} {ar ? 'جنيه' : 'EGP'}
              </label>
            ))}
          </div>
          <p className="mt-2 font-bold">{ar ? 'الإجمالي التقريبي:' : 'Estimated total:'} {total.toLocaleString(ar ? 'ar-EG' : 'en-US')} {ar ? 'جنيه' : 'EGP'}</p>
        </div>
      )}

      <div className="mt-5">
        <h3 className="font-bold">{ar ? 'أقرب مكتب ليك' : 'Nearest office'}</h3>
        <input className="input mt-2" value={gov} onChange={(e) => setGov(e.target.value)}
          placeholder={ar ? 'محافظتك أو مدينتك' : 'Your governorate or city'} aria-label={ar ? 'المحافظة' : 'Governorate'} />
        <a className="btn btn-ghost btn-sm mt-2 no-underline" target="_blank" rel="noopener noreferrer"
          href={`https://www.google.com/maps/search/${encodeURIComponent(`${location} ${gov}`)}`}>
          {ar ? 'دور على الخريطة' : 'Search on map'}
        </a>
      </div>
    </section>
  );
}
