import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import { useCatalog } from '../lib/catalog';
import { matches, normalize } from '../lib/arabic';
import { pick } from '../lib/types';
import Icon from './Icon';

/** Hero search with instant suggestions: typing (or focusing) shows matching
 *  services — colloquial-Arabic aware via lib/arabic — so visitors land on the
 *  service page in one tap instead of going through a results page first.
 *  Submitting still goes to /services?q=… for the full filtered list. */
export default function SearchBox({ large = false }: { large?: boolean }) {
  const { t, lang, to } = useLocale();
  const { catalog } = useCatalog();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const ar = lang === 'ar';
  const query = q.trim();

  const suggestions = useMemo(() => {
    const services = catalog?.services ?? [];
    if (!query) return services.filter((s) => s.popular).slice(0, 5);
    if (normalize(query).length < 2) return [];
    const nq = normalize(query);
    const cats = new Map((catalog?.categories ?? []).map((c) => [c.slug, c]));
    return services
      .map((s) => {
        const c = cats.get(s.category);
        const hay = normalize([s.title_ar, s.title_en, s.summary_ar, s.summary_en, c?.title_ar, c?.title_en, s.slug.replace(/-/g, ' ')].join(' '));
        if (!matches(hay, query)) return null;
        const title = normalize(pick(s, 'title', lang));
        // Rank: title starts with query > title contains it > summary/category
        // match; popular services first within each band.
        const band = title.startsWith(nq) ? 0 : title.includes(nq) ? 1 : 2;
        return { s, score: band * 2 + (s.popular ? 0 : 1) };
      })
      .filter((x): x is { s: (typeof services)[number]; score: number } => x !== null)
      .sort((a, b) => a.score - b.score || pick(a.s, 'title', lang).localeCompare(pick(b.s, 'title', lang), lang))
      .slice(0, 6)
      .map((x) => x.s);
  }, [catalog, query, lang]);

  const catTitle = (slug: string) => {
    const c = catalog?.categories.find((x) => x.slug === slug);
    return c ? pick(c, 'title', lang) : '';
  };

  const goService = (slug: string) => {
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'search_suggestion_click', { search_term: query, service: slug });
    setOpen(false);
    nav(to(`/services/${slug}`));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (open && active >= 0 && suggestions[active]) { goService(suggestions[active].slug); return; }
    setOpen(false);
    nav(`${to('/services')}${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); setActive(-1); }
    else if (e.key === 'ArrowDown' && suggestions.length) { e.preventDefault(); setOpen(true); setActive((a) => (a + 1) % suggestions.length); }
    else if (e.key === 'ArrowUp' && suggestions.length) { e.preventDefault(); setOpen(true); setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1)); }
  };

  const showList = open && suggestions.length > 0;
  const showEmpty = open && query.length >= 2 && suggestions.length === 0 && !!catalog;

  return (
    <form role="search" onSubmit={submit} className="relative flex w-full gap-2" aria-label={t('hero.label')}>
      <div className="relative flex-1">
        <Icon name="search" className="pointer-events-none absolute start-4 top-1/2 z-10 -translate-y-1/2 text-muted" />
        <input
          type="search" value={q} enterKeyHint="search" autoComplete="off"
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKey}
          placeholder={t('hero.placeholder')} aria-label={t('hero.label')}
          role="combobox" aria-expanded={showList} aria-controls="search-suggestions"
          aria-activedescendant={active >= 0 ? `search-suggestion-${active}` : undefined}
          className={`input ps-12 ${large ? 'min-h-[3.5rem] text-lg' : ''}`}
        />
        <span className="sr-only" role="status" aria-live="polite">
          {showList && query ? (ar ? `${suggestions.length} خدمة مطابقة لبحثك` : `${suggestions.length} matching services`) : ''}
        </span>
        {showEmpty && (
          <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 rounded-2xl border border-line bg-surface p-4 text-start shadow-lg" role="status">
            <p className="m-0 font-bold text-ink">{ar ? `مفيش خدمة بالاسم ده: «${query}»` : `No service matches “${query}”`}</p>
            <p className="m-0 mt-1 text-sm text-muted">{ar ? 'جرّب كلمة أقصر أو الاسم اللي بتقوله في الكلام العادي، زي «بطاقة» أو «جواز».' : 'Try a shorter word or the everyday name, like “ID” or “passport”.'}</p>
          </div>
        )}
        {showList && (
          <div id="search-suggestions" role="listbox" aria-label={ar ? 'اقتراحات البحث' : 'Search suggestions'}
            className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-2xl border border-line bg-surface text-start shadow-[0_28px_50px_-20px_rgba(60,20,110,0.45)]">
            <p className="m-0 px-4 pb-1 pt-3 text-xs font-bold text-muted">
              {query ? (ar ? 'خدمات مطابقة' : 'Matching services') : (ar ? 'الأكثر طلبًا' : 'Most requested')}
            </p>
            <ul className="m-0 list-none p-1.5">
              {suggestions.map((s, i) => (
                <li key={s.id} id={`search-suggestion-${i}`} role="option" aria-selected={i === active}>
                  <button type="button"
                    onMouseDown={(e) => { e.preventDefault(); goService(s.slug); }}
                    onMouseEnter={() => setActive(i)}
                    className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 px-3 py-2.5 text-start ${i === active ? 'bg-primary-soft' : 'bg-transparent'}`}>
                    <span className="tile-icon !h-9 !w-9 shrink-0 !rounded-[10px]"><Icon name="search" size={16} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold leading-snug text-ink">{pick(s, 'title', lang)}</span>
                      <span className="block truncate text-xs text-muted">{catTitle(s.category)}</span>
                    </span>
                    <Icon name="arrow" size={15} className="flip-rtl shrink-0 text-muted" />
                  </button>
                </li>
              ))}
            </ul>
            {query && (
              <button type="button" onMouseDown={(e) => { e.preventDefault(); setOpen(false); nav(`${to('/services')}?q=${encodeURIComponent(query)}`); }}
                className="block w-full cursor-pointer border-0 border-t border-line bg-transparent px-4 py-3 text-center text-sm font-bold text-primary">
                {ar ? `عرض كل النتائج عن «${query}»` : `See all results for “${query}”`}
              </button>
            )}
          </div>
        )}
      </div>
      <button type="submit" className={`btn btn-primary ${large ? 'min-h-[3.5rem] px-6' : ''}`}>{t('hero.button')}</button>
    </form>
  );
}
