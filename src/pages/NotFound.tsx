import { Link, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useRef } from 'react';
import { useLocale } from '../lib/useLocale';
import { useCatalog } from '../lib/catalog';
import { normalize } from '../lib/arabic';
import { pick } from '../lib/types';
import { useAnim } from '../lib/anim';
import Seo from '../components/Seo';
import SearchBox from '../components/SearchBox';
import ServiceRow from '../components/ServiceRow';

/** Smart 404 recovery: instead of a dead end, visitors who arrive from an old
 *  or mistyped link get instant search, a "did you mean" guess derived from
 *  the broken URL itself, the most-requested services, and category shortcuts
 *  — so shared/old links keep converting instead of bouncing. The GA event
 *  records which paths break, so they can be fixed at the source. */
export default function NotFound() {
  const { t, lang, to } = useLocale();
  const { catalog } = useCatalog();
  const loc = useLocation();
  const root = useRef<HTMLDivElement>(null);
  const ar = lang === 'ar';

  useAnim(root, ({ gsap }) => {
    gsap.fromTo('.nf-a', { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.55 });
  }, []);

  useEffect(() => {
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'page_not_found', { page_path: loc.pathname });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "Did you mean": score services against the words in the broken URL, e.g.
  // /ar/services/national-id -> national-id-new. Falls back to most-requested.
  const { suggested, guessed } = useMemo(() => {
    const services = catalog?.services ?? [];
    const last = decodeURIComponent(loc.pathname.split('/').filter(Boolean).pop() || '');
    const tokens = normalize(last.replace(/-/g, ' ')).split(' ')
      .filter((w) => w.length > 2 && !['services', 'category', 'articles', 'governorates', 'page', 'not'].includes(w));
    if (tokens.length) {
      const scored = services
        .map((s) => {
          const slugTokens = new Set(s.slug.split('-'));
          // Exact title-word match only: substring matching lets junk tokens
          // like "not" hit "notarization" and hijack the popular fallback.
          const titleTokens = new Set(normalize(`${s.title_ar} ${s.title_en}`).split(' '));
          const score = tokens.reduce((n, w) => n + (slugTokens.has(w) ? 2 : 0) + (titleTokens.has(w) ? 1 : 0), 0);
          return { s, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score || Number(b.s.popular) - Number(a.s.popular))
        .slice(0, 3)
        .map((x) => x.s);
      if (scored.length) return { suggested: scored, guessed: true };
    }
    return { suggested: services.filter((s) => s.popular).slice(0, 5), guessed: false };
  }, [catalog, loc.pathname]);

  const catBySlug = useMemo(
    () => new Map((catalog?.categories ?? []).map((c) => [c.slug, c])),
    [catalog],
  );
  const categories = catalog?.categories ?? [];

  return (
    <div ref={root} className="container-page py-14 text-center md:py-20">
      <Seo title={t('notFound.title')} description={t('notFound.body')} path="/404" noindex />
      <p className="nf-a rv text-7xl font-semibold text-primary" aria-hidden="true">404</p>
      <h1 className="nf-a rv mt-4 text-2xl">{t('notFound.title')}</h1>
      <p className="nf-a rv mx-auto mt-2 max-w-md text-muted">
        {ar
          ? 'الصفحة دي مش موجودة أو اتنقلت، بس الخدمة اللي بتدور عليها غالبًا موجودة. جرّب البحث أو اختار من تحت.'
          : 'This page does not exist or has moved, but the service you need is probably here. Try searching or pick below.'}
      </p>

      <div className="nf-a rv relative z-30 mx-auto mt-8 max-w-xl text-start">
        <SearchBox large />
      </div>

      {suggested.length > 0 && (
        <section aria-labelledby="nf-suggest" className="mx-auto mt-12 max-w-2xl text-start">
          <h2 id="nf-suggest" className="text-xl">
            {guessed
              ? (ar ? 'يمكن قصدك واحدة من دول؟' : 'Did you mean one of these?')
              : (ar ? 'الأكثر طلبًا على دليلك' : 'Most requested on Dalilak')}
          </h2>
          <div className="mt-3 rounded-xl border border-line bg-surface px-3 md:px-5">
            {suggested.map((s) => (
              <ServiceRow key={s.id} service={s} category={catBySlug.get(s.category)} />
            ))}
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section aria-labelledby="nf-cats" className="mx-auto mt-10 max-w-2xl text-start">
          <h2 id="nf-cats" className="text-xl">{ar ? 'أو تصفّح حسب التصنيف' : 'Or browse by category'}</h2>
          <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0">
            {categories.map((c) => (
              <Link key={c.id} to={to(`/category/${c.slug}`)} className="chip shrink-0 py-2 no-underline">
                {pick(c, 'title', lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-2">
        <Link to={to('')} className="btn btn-primary no-underline">{t('notFound.home')}</Link>
        <Link to={to('/services')} className="btn btn-ghost no-underline">
          {ar ? 'كل الخدمات' : 'All services'}
        </Link>
      </div>
    </div>
  );
}
