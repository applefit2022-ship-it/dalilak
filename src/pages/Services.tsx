import { useEffect, useMemo, useRef } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import { useCatalog } from '../lib/catalog';
import { matches, normalize } from '../lib/arabic';
import { pick } from '../lib/types';
import { loadGsap, prefersReduced, staggerIn, inlineStart } from '../lib/anim';
import Seo from '../components/Seo';
import Icon from '../components/Icon';
import ServiceRow from '../components/ServiceRow';
import AdSlot from '../components/AdSlot';
import NotFound from './NotFound';

type Sort = 'relevance' | 'az' | 'popular' | 'new';

export default function Services({ byCategoryRoute = false }: { byCategoryRoute?: boolean }) {
  const { t, lang, to } = useLocale();
  const { catalog, loading } = useCatalog();
  const { slug } = useParams();
  const [sp, setSp] = useSearchParams();
  const list = useRef<HTMLDivElement>(null);

  const q = sp.get('q') || '';
  const cat = byCategoryRoute ? slug || '' : sp.get('cat') || '';
  const sortParam = sp.get('sort') as Sort | null;
  // While searching, "best match" is the default (like the hero search and
  // AskDalilak): alphabetical order buries the service people actually want.
  const sort: Sort = sortParam || (q ? 'relevance' : 'az');
  const type = sp.get('type') || '';
  const popOnly = sp.get('pop') === '1';

  const cats = catalog?.categories ?? [];
  const catBySlug = useMemo(() => new Map(cats.map((c) => [c.slug, c])), [cats]);

  // Normalised haystack per service (Arabic-aware: diacritics, alef/ya/ta-marbuta variants, digits)
  // Private services are labelled non-government in their summary/tips.
  const index = useMemo(() => (catalog?.services ?? []).map((s) => {
    const c = catBySlug.get(s.category);
    const hay = normalize([s.title_ar, s.title_en, s.summary_ar, s.summary_en, c?.title_ar, c?.title_en, s.slug.replace(/-/g, ' ')].join(' '));
    const priv = /غير حكومية/.test(`${s.summary_ar} ${s.tips_ar}`) || /non-government/i.test(`${s.summary_en} ${s.tips_en}`);
    return { s, hay, priv };
  }), [catalog, catBySlug]);

  const counts = useMemo(() => {
    const byCat = new Map<string, number>();
    let gov = 0; let priv = 0; let pop = 0;
    index.forEach(({ s, priv: p }) => {
      byCat.set(s.category, (byCat.get(s.category) ?? 0) + 1);
      if (p) priv += 1; else gov += 1;
      if (s.popular) pop += 1;
    });
    return { byCat, gov, priv, pop };
  }, [index]);

  const results = useMemo(() => {
    let r = index.filter(({ s, hay, priv }) => (!cat || s.category === cat) && matches(hay, q)
      && (!type || (type === 'private' ? priv : !priv)) && (!popOnly || s.popular)).map((x) => x.s);
    const key = (s: (typeof r)[number]) => pick(s, 'title', lang);
    if (sort === 'relevance') {
      // Title match first, then most-requested, then alphabetical. Token-based
      // so colloquial queries («عايز أطلع بطاقة») still rank by the meaningful word.
      const tokens = normalize(q).split(' ').filter((w) => w.length > 1);
      const score = (s: (typeof r)[number]) => {
        const title = normalize(key(s));
        const band = !tokens.length ? 2 : tokens.some((w) => title.startsWith(w)) ? 0 : tokens.some((w) => title.includes(w)) ? 1 : 2;
        return band * 2 + (s.popular ? 0 : 1);
      };
      r = [...r].sort((a, b) => score(a) - score(b) || key(a).localeCompare(key(b), lang));
    }
    if (sort === 'az') r = [...r].sort((a, b) => key(a).localeCompare(key(b), lang));
    if (sort === 'popular') r = [...r].sort((a, b) => Number(b.popular) - Number(a.popular) || key(a).localeCompare(key(b), lang));
    if (sort === 'new') r = [...r].sort((a, b) => (b.last_verified || '').localeCompare(a.last_verified || '') || key(a).localeCompare(key(b), lang));
    return r;
  }, [index, q, cat, sort, lang, type, popOnly]);

  const update = (patch: Record<string, string>) => {
    const next = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSp(next, { replace: true });
  };

  // Animate results whenever the result set changes (search results micro-interaction)
  const sig = results.map((r) => r.id).join('|');
  useEffect(() => {
    if (prefersReduced() || !list.current) return;
    let dead = false;
    loadGsap().then((g) => { if (!dead && list.current) staggerIn(g, list.current.querySelectorAll('[data-service-row]'), { x: inlineStart(10), y: 0 }); });
    return () => { dead = true; };
  }, [sig]);

  const current = catBySlug.get(cat);
  if (byCategoryRoute && catalog && !loading && !current) return <NotFound />;

  const title = current ? t('services.inCategory', { name: pick(current, 'title', lang) }) : t('services.title');
  const desc = current ? pick(current, 'desc', lang) : t('services.metaDesc');

  return (
    <div className="container-page py-10 md:py-14">
      <Seo title={title} description={desc} path={byCategoryRoute ? `/category/${slug}` : '/services'} />
      <h1 className="text-2xl md:text-3xl">{title}</h1>
      {current && <p className="mt-2 max-w-prose text-muted">{desc}</p>}

      <div className="svc-sticky mt-8"><div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <div className="relative">
          <label htmlFor="svc-q" className="sr-only">{t('services.searchLabel')}</label>
          <Icon name="search" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
          <input id="svc-q" type="search" value={q} onChange={(e) => update({ q: e.target.value })} placeholder={t('services.placeholder')} className="input ps-12 pe-12" autoComplete="off" enterKeyHint="search" />
          {q && (
            <button type="button" aria-label={t('services.clear')} onClick={() => update({ q: '' })} className="absolute end-1 top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center border-0 bg-transparent text-muted">
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
        <div>
          <label htmlFor="svc-sort" className="sr-only">{t('services.sort')}</label>
          <select id="svc-sort" className="select md:w-52" value={sort} onChange={(e) => update({ sort: e.target.value === (q ? 'relevance' : 'az') ? '' : e.target.value })}>
            <option value="relevance">{lang === 'ar' ? 'الأقرب لبحثك' : 'Best match'}</option>
            <option value="az">{t('services.sortAz')}</option>
            <option value="popular">{t('services.sortPopular')}</option>
            <option value="new">{t('services.sortNew')}</option>
          </select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={t('services.type')}>
        {([['', t('services.typeAll'), counts.gov + counts.priv], ['gov', t('services.typeGov'), counts.gov], ['private', t('services.typePrivate'), counts.priv]] as const).map(([v, label, n]) => (
          <button key={v || 'all'} type="button" className={`chip cursor-pointer border-0 py-2 ${type === v ? '!bg-primary !text-primary-ink' : ''}`} aria-pressed={type === v} onClick={() => update({ type: v })}>{label}{!loading && ` (${n})`}</button>
        ))}
        <button type="button" className={`chip cursor-pointer border-0 py-2 ${popOnly ? '!bg-primary !text-primary-ink' : ''}`} aria-pressed={popOnly} onClick={() => update({ pop: popOnly ? '' : '1' })}>{t('services.popularOnly')}{!loading && ` (${counts.pop})`}</button>
        {(q || cat || type || popOnly || sortParam) && !byCategoryRoute && (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setSp({}, { replace: true })}>{t('services.clear')}</button>
        )}
        {(q || type || popOnly || sortParam) && byCategoryRoute && (
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setSp({}, { replace: true })}>{t('services.clear')}</button>
        )}
      </div>

      </div>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={t('services.category')}>
        {!byCategoryRoute && (
          <button type="button" className={`chip shrink-0 cursor-pointer border-0 py-2 ${!cat ? '!bg-primary !text-primary-ink' : ''}`} aria-pressed={!cat} onClick={() => update({ cat: '' })}>{t('services.all')}</button>
        )}
        {cats.map((c) => {
          const active = cat === c.slug;
          return byCategoryRoute ? (
            <Link key={c.id} to={to(`/category/${c.slug}`)} className={`chip shrink-0 py-2 no-underline ${active ? '!bg-primary !text-primary-ink' : ''}`} aria-current={active ? 'page' : undefined}>{pick(c, 'title', lang)}{!loading && ` (${counts.byCat.get(c.slug) ?? 0})`}</Link>
          ) : (
            <button key={c.id} type="button" className={`chip shrink-0 cursor-pointer border-0 py-2 ${active ? '!bg-primary !text-primary-ink' : ''}`} aria-pressed={active} onClick={() => update({ cat: active ? '' : c.slug })}>{pick(c, 'title', lang)}{!loading && ` (${counts.byCat.get(c.slug) ?? 0})`}</button>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-muted" role="status" aria-live="polite">{loading ? t('common.loading') : t('services.results', { count: results.length })}</p>

      <div ref={list} className="mt-2 rounded-xl border border-line bg-surface px-3 md:px-5">
        {loading && (
          <div aria-busy="true" aria-label={t('common.loading')}>
            {[0,1,2,3,4,5].map((i) => <div key={i} className="skeleton skeleton-row" aria-hidden="true" />)}
          </div>
        )}
        {!loading && results.map((s) => <ServiceRow key={s.id} service={s} category={catBySlug.get(s.category)} />)}
        {!loading && results.length === 0 && (
          <div className="py-12 text-center">
            <Icon name="search" size={36} className="mx-auto text-muted" />
            <h2 className="mt-3 text-xl">{t('services.emptyTitle')}</h2>
            <p className="mx-auto mt-1 max-w-md text-muted">
              {lang === 'ar'
                ? 'جرّب كلمة أقصر أو اسم الخدمة زي ما بتقوله في الكلام العادي، أو شيل الفلاتر. ولو لسه مش لاقيها، دي أكثر خدمات الناس بتدور عليها:'
                : 'Try a shorter word or the everyday name of the service, or clear the filters. Still stuck? These are the services people look for most:'}
            </p>
            <div className="mx-auto mt-6 flex max-w-xl flex-wrap justify-center gap-2">
              {index.filter((x) => x.s.popular).slice(0, 6).map(({ s }) => (
                <Link key={s.id} to={to(`/services/${s.slug}`)} className="chip py-2 no-underline"
                  onClick={() => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'empty_results_click', { service: s.slug, query: q })}>
                  {pick(s, 'title', lang)}
                </Link>
              ))}
            </div>
            <button type="button" className="btn btn-ghost mt-6" onClick={() => setSp({}, { replace: true })}>{t('services.clear')}</button>
          </div>
        )}
      </div>
      <AdSlot id="services-bottom" className="mt-8" />
    </div>
  );
}
