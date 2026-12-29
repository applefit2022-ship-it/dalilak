import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import { useCatalog } from '../lib/catalog';
import { pick } from '../lib/types';
import { countTo, inlineStart, revealOnScroll, useAnim } from '../lib/anim';
import { categoryImage, HERO_IMAGES } from '../lib/images';
import Seo from '../components/Seo';
import SearchBox from '../components/SearchBox';
import Icon from '../components/Icon';
import Disclaimer from '../components/Disclaimer';
import AdSlot from '../components/AdSlot';
import { AskDalilak } from '../components/CitizenTools';

export default function Home() {
  const { t, lang, to } = useLocale();
  const { catalog } = useCatalog();
  const root = useRef<HTMLDivElement>(null);
  const cats = catalog?.categories ?? [];
  const services = catalog?.services ?? [];
  const popular = services.filter((s) => s.popular).slice(0, 8);
  // Freshest services first (by last verification): daily expansion keeps
  // adding services, so surface the newest additions on the homepage to
  // reward return visits and give new pages internal links.
  const newest = [...services]
    .filter((s) => s.last_verified)
    .sort((a, b) => (b.last_verified || '').localeCompare(a.last_verified || ''))
    .slice(0, 4);
  const catBySlug = new Map(cats.map((c) => [c.slug, c]));
  const counts = new Map<string, number>();
  services.forEach((s) => counts.set(s.category, (counts.get(s.category) || 0) + 1));
  const ar = lang === 'ar';

  // Recently viewed services (recorded on the service page, this device only):
  // returning visitors continue where they left off instead of searching again.
  const [recentSlugs, setRecentSlugs] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('dalilak.recent') || '[]') as string[]; } catch { return []; }
  });
  const recent = recentSlugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .slice(0, 4);
  const checklistDone = (id: string, total: number) => {
    try {
      const ticked = JSON.parse(localStorage.getItem(`dalilak.check.${id}`) || '[]') as number[];
      return ticked.filter((i) => i < total).length;
    } catch { return 0; }
  };
  const clearRecent = () => {
    setRecentSlugs([]);
    try { localStorage.removeItem('dalilak.recent'); } catch { /* ignore */ }
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'recent_clear');
  };

    // Share-the-site card: word of mouth is Dalilak's free growth channel, so
  // give happy visitors a one-tap WhatsApp / copy-link / native-share path.
  const [copied, setCopied] = useState(false);
  const shareUrl = 'https://is.gd/dalilak';
  const shareText = ar
    ? 'قبل ما تروح أي مصلحة، شوف دليلك الحكومي: الأوراق المطلوبة والخطوات والرسوم والروابط الرسمية، عشان تخلّص من أول زيارة.'
    : 'Before any government office visit, check Dalilak: required documents, steps, fees and official links, so you finish in one visit.';
  const trackShare = (method: string) =>
    (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'share_site_click', { method });
  const copyShareLink = async () => {
    trackShare('copy');
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch { /* clipboard unavailable: the visible short link still works */ }
  };
  const nativeShare = async () => {
    trackShare('native');
    try {
      if (navigator.share) await navigator.share({ title: ar ? 'دليلك الحكومي' : 'Dalilak', text: shareText, url: shareUrl });
      else await copyShareLink();
    } catch { /* visitor cancelled the share sheet */ }
  };

useAnim(root, ({ gsap }) => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('.hero-a', { opacity: 0, x: inlineStart(22) }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.09 })
      .fromTo('.hero-b', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.08 }, '-=0.3')
      .fromTo('.hero-deco', { opacity: 0, scale: 0.94, y: 16 }, { opacity: 1, scale: 1, y: 0, duration: 0.8 }, 0.1);
  }, []);

  useAnim(root, (g, el) => {
    revealOnScroll(g, el, '.rv-scroll');
  }, [catalog?.categories.length]);

  const statRefs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    if (!catalog) return;
    [services.length, cats.length, services.filter((x) => x.popular).length]
      .forEach((n, i) => { void countTo(statRefs.current[i], n); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [catalog?.services.length]);

  const tourSlugs = ['civil', 'travel', 'vehicles', 'health'];
  const tour = tourSlugs.map((slug) => catBySlug.get(slug)).filter(Boolean) as NonNullable<ReturnType<typeof catBySlug.get>>[];
  // Active tour step drives heading/description/link (React state), so the
  // copy can never lag behind the crossfading image/counter.
  const [activeTour, setActiveTour] = useState(0);

  useAnim(root, ({ gsap, ScrollTrigger }, el) => {
    gsap.to('.cine-hero-img', { scale: 1.16, ease: 'none',
      scrollTrigger: { trigger: '.cine-hero', start: 'top top', end: 'bottom top', scrub: true } });
    const slides = gsap.utils.toArray<HTMLElement>('.tour-media', el);
    if (slides.length < 2) return;
    const count = el.querySelector('.tour-count');
    const bar = el.querySelector<HTMLElement>('.tour-progress > span');
    const tl = gsap.timeline({ scrollTrigger: {
      trigger: '.tour', start: 'top top', end: `+=${slides.length * 700}`,
      pin: true, scrub: 0.6, anticipatePin: 1,
      onUpdate: (self) => {
        // Timeline has slides.length-1 crossfades; the active step flips at
        // each crossfade midpoint, matching the image the visitor sees.
        const idx = Math.min(slides.length - 1, Math.round(self.progress * (slides.length - 1)));
        setActiveTour((prev) => (prev === idx ? prev : idx));
        if (count) count.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
        if (bar) bar.style.width = `${Math.max(100 / slides.length, self.progress * 100)}%`;
      },
    }});
    slides.forEach((slide, i) => {
      if (i === 0) return;
      tl.to(slides[i - 1], { autoAlpha: 0, scale: 1.04, duration: 1 }, i - 1)
        .fromTo(slide, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1 }, i - 1);
    });
    void ScrollTrigger;
  }, [tour.length]);

  const stats = [
    { n: services.length, label: ar ? 'خدمة موثقة' : 'documented services' },
    { n: cats.length, label: ar ? 'قسم' : 'categories' },
    { n: services.filter((s) => s.popular).length, label: ar ? 'خدمة الأكثر طلبًا' : 'most-requested' },
  ];

  return (
    <div ref={root}>
      <Seo title={t('seo.homeTitle')} description={t('seo.homeDesc')} path="/" />

      <section className="cine-hero border-b border-line">
        <img className="cine-hero-img" src={HERO_IMAGES.main} alt="" loading="eager" fetchPriority="high" width={1600} height={1000} />
        <span className="cine-hero-shade" aria-hidden="true" />
        <div className="container-page relative py-16 md:py-28">
          <p className="hero-a rv eyebrow">{t('hero.kicker')}</p>
          <span className="hero-a rv rule-gold mt-3" />
          <h1 className="hero-a cine-title mt-5">{t('hero.title')}</h1>
          <p className="hero-b rv hero-sub mt-4 max-w-prose text-lg">{t('hero.sub')}</p>
          <div className="hero-b rv search-card relative z-30 mt-8 max-w-2xl"><SearchBox large /></div>
          {popular.length > 0 && (
            <p className="hero-b rv mt-5 flex flex-wrap items-center gap-2 text-sm text-white/85">
              <span>{t('hero.try')}</span>
              {popular.slice(0, 3).map((sv) => (
                <Link key={sv.id} to={to(`/services/${sv.slug}`)} className="chip no-underline">{pick(sv, 'title', lang)}</Link>
              ))}
            </p>
          )}
          <dl className="hero-b rv mt-8 flex flex-wrap gap-3">
            {stats.map((st, i) => (
              <div key={st.label} className="stat-pill">
                <dt className="order-2 text-sm">{st.label}</dt>
                <dd ref={(el) => { statRefs.current[i] = el; }} className="order-1 text-2xl font-bold">{st.n || '…'}</dd>
              </div>
            ))}
          </dl>
          <p className="hero-b rv cine-badge">
            <span className="hero-badge-check"><Icon name="check" size={18} /></span>
            <span>{ar ? 'جاهز من أول زيارة، من غير ما ترجع تاني' : 'Ready first time — no second trip'}</span>
          </p>
        </div>
      </section>

      {recent.length > 0 && (
        <section className="container-page pt-10" aria-labelledby="recent-h">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="recent-h" className="text-2xl">{ar ? 'كمّل من حيث وقفت' : 'Continue where you left off'}</h2>
              <p className="mt-1 text-sm text-muted">{ar ? 'آخر خدمات شفتها على الجهاز ده، بتقدّم تجهيز أوراقك.' : 'Services you viewed on this device, with your document progress.'}</p>
            </div>
            <button type="button" onClick={clearRecent} className="btn btn-quiet btn-sm flex-none">{ar ? 'مسح' : 'Clear'}</button>
          </div>
          <ul className="mt-5 flex list-none snap-x gap-3 overflow-x-auto p-0 pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
            {recent.map((s) => {
              const totalDocs = s.documents.length;
              const doneDocs = checklistDone(s.id, totalDocs);
              const pct = totalDocs ? Math.round((doneDocs / totalDocs) * 100) : 0;
              return (
                <li key={s.id} className="w-[78%] flex-none snap-start sm:w-auto">
                  <Link to={to(`/services/${s.slug}`)} className="svc-card no-underline"
                    onClick={() => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'recent_click', { service: s.slug })}>
                    <span className="svc-card-media" style={{ height: '6.5rem' }}>
                      <img src={categoryImage(s.category)} alt="" loading="lazy" decoding="async" width={800} height={600} />
                      {catBySlug.get(s.category) && <span className="svc-card-cat">{pick(catBySlug.get(s.category)!, 'title', lang)}</span>}
                    </span>
                    <span className="block p-4">
                      <span className="block font-bold leading-snug text-ink">{pick(s, 'title', lang)}</span>
                      <span className="mt-3 block h-2 overflow-hidden rounded-full bg-primary-soft" role="progressbar" aria-valuemin={0} aria-valuemax={totalDocs} aria-valuenow={doneDocs}>
                        <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                      </span>
                      <span className="mt-2 block text-sm font-semibold text-primary">
                        {doneDocs > 0
                          ? (ar ? `جهّزت ${doneDocs} من ${totalDocs} ورقة — كمّل الباقي` : `${doneDocs} of ${totalDocs} documents ready — keep going`)
                          : (ar ? `${totalDocs} ورقة مطلوبة — ابدأ التجهيز` : `${totalDocs} documents needed — start preparing`)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <AskDalilak />
      <section className="container-page py-14" aria-labelledby="cats-h">
        <div className="rv-scroll max-w-prose">
          <h2 id="cats-h" className="text-2xl">{t('home.categories')}</h2>
          <p className="mt-2 text-muted">{t('home.categoriesSub')}</p>
        </div>
        <ul className="mt-8 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 md:gap-4 lg:grid-cols-4" aria-busy={!catalog}>
          {!catalog && [0,1,2,3,4,5,6,7].map((i) => <li key={i} className="skeleton skeleton-card" aria-hidden="true" />)}
          {cats.map((c) => (
            <li key={c.id} className="rv-scroll">
              <Link to={to(`/category/${c.slug}`)} className="cat-card no-underline">
                <img src={categoryImage(c.slug)} alt="" loading="lazy" decoding="async" width={800} height={600} />
                <span className="cat-card-shade" />
                <span className="cat-card-icon"><Icon name={c.icon} size={20} /></span>
                <span className="cat-card-text">
                  <span className="block text-[1.02rem] font-bold leading-snug">{pick(c, 'title', lang)}</span>
                  <span className="mt-1 block text-xs opacity-90">{t('home.servicesCount', { count: counts.get(c.slug) || 0 })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <AdSlot id="home-mid" className="container-page" />

      <section className="border-y border-line bg-raised py-14" aria-labelledby="pop-h">
        <div className="container-page">
          <div className="rv-scroll flex items-end justify-between gap-4">
            <h2 id="pop-h" className="text-2xl">{t('home.popular')}</h2>
            <Link to={to('/services')} className="btn btn-ghost btn-sm no-underline">{t('home.viewAll')}<Icon name="arrow" size={16} className="flip-rtl" /></Link>
          </div>
          <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((s) => {
              const c = catBySlug.get(s.category);
              return (
                <li key={s.id} className="rv-scroll">
                  <Link to={to(`/services/${s.slug}`)} className="svc-card no-underline">
                    <span className="svc-card-media">
                      <img src={categoryImage(s.category)} alt="" loading="lazy" decoding="async" width={800} height={600} />
                      {c && <span className="svc-card-cat">{pick(c, 'title', lang)}</span>}
                    </span>
                    <span className="block p-4">
                      <span className="block font-bold leading-snug text-ink">{pick(s, 'title', lang)}</span>
                      <span className="mt-1.5 block line-clamp-2 text-sm text-muted">{pick(s, 'summary', lang)}</span>
                      <span className="svc-card-more">{ar ? 'المستندات والخطوات' : 'Documents & steps'}<Icon name="arrow" size={15} className="flip-rtl" /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>


      {newest.length > 0 && (
        <section className="container-page py-14" aria-labelledby="new-h">
          <div className="rv-scroll flex items-end justify-between gap-4">
            <div>
              <h2 id="new-h" className="text-2xl">{ar ? 'خدمات اتحدّثت قريب' : 'Recently updated services'}</h2>
              <p className="mt-1 text-sm text-muted">{ar ? 'بنضيف ونراجع خدمات جديدة على طول — دي أحدثها.' : 'We keep adding and reviewing services — here are the latest.'}</p>
            </div>
            <Link to={to('/services?sort=new')} className="btn btn-ghost btn-sm flex-none no-underline">{ar ? 'شوف الأحدث' : 'See newest'}<Icon name="arrow" size={16} className="flip-rtl" /></Link>
          </div>
          <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {newest.map((s) => {
              const c = catBySlug.get(s.category);
              return (
                <li key={s.id} className="rv-scroll">
                  <Link to={to(`/services/${s.slug}`)} className="svc-card no-underline"
                    onClick={() => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'newest_click', { service: s.slug })}>
                    <span className="svc-card-media">
                      <img src={categoryImage(s.category)} alt="" loading="lazy" decoding="async" width={800} height={600} />
                      {c && <span className="svc-card-cat">{pick(c, 'title', lang)}</span>}
                    </span>
                    <span className="block p-4">
                      <span className="block font-bold leading-snug text-ink">{pick(s, 'title', lang)}</span>
                      <span className="mt-1.5 block line-clamp-2 text-sm text-muted">{pick(s, 'summary', lang)}</span>
                      <span className="svc-card-more">{ar ? `${s.documents.length} ورقة مطلوبة` : `${s.documents.length} documents needed`}<Icon name="arrow" size={15} className="flip-rtl" /></span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {tour.length > 1 && (
        <section className="tour" aria-label={t('home.categories')}>
          <div className="tour-stage">
            {tour.map((c, i) => (
              <article key={c.id} className={`tour-slide${i === activeTour ? ' is-active' : ''}`}>
                <div className="tour-media" aria-hidden="true">
                  <img src={categoryImage(c.slug)} alt="" loading="lazy" decoding="async" width={1600} height={1000} />
                  <span className="tour-shade" />
                </div>
                <div className="tour-copy container-page relative">
                  <h3>{pick(c, 'title', lang)}</h3>
                  <p>{pick(c, 'desc', lang) || t('home.servicesCount', { count: counts.get(c.slug) || 0 })}</p>
                  <Link to={to(`/category/${c.slug}`)} className="btn btn-primary mt-6 no-underline">{t('home.viewAll')}<Icon name="arrow" size={16} className="flip-rtl" /></Link>
                </div>
              </article>
            ))}
            <div className="tour-meta container-page">
              <p className="tour-count" aria-hidden="true">01 / {String(tour.length).padStart(2, '0')}</p>
              <div className="tour-progress" aria-hidden="true"><span /></div>
            </div>
          </div>
        </section>
      )}

      <section className="container-page py-14" aria-labelledby="how-h">
        <h2 id="how-h" className="rv-scroll text-2xl">{t('home.how')}</h2>
        <ol className="mt-8 grid list-none gap-4 p-0 md:grid-cols-3">
          {[
            { n: 1, img: categoryImage('telecom') },
            { n: 2, img: categoryImage('civil') },
            { n: 3, img: HERO_IMAGES.family },
          ].map(({ n, img }) => (
            <li key={n} className="rv-scroll how-card">
              <span className="how-card-media"><img src={img} alt="" loading="lazy" decoding="async" width={800} height={600} /><span className="how-num">{n}</span></span>
              <span className="block p-5">
                <span className="block text-lg font-bold">{t(`home.how${n}t`)}</span>
                <span className="mt-1 block text-muted">{t(`home.how${n}d`)}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="rv-scroll cta-banner mt-14">
          <img src={HERO_IMAGES.payment} alt="" loading="lazy" decoding="async" width={1200} height={600} />
          <span className="cta-shade" />
          <div className="relative max-w-2xl">
            <h2 className="text-2xl text-white">{ar ? 'كل اللي تحتاجه، عند صاحبك الخبير' : 'Everything you need, with your expert friend'}</h2>
            <p className="mt-2 text-white/90">{ar ? 'خدمات حكومية وغير حكومية، أقولك فيها الأوراق والخطوات والرسوم بصراحة، وبالروابط الرسمية.' : 'Government and non-government services, with honest fees, clear steps and official links.'}</p>
            <Link to={to('/services')} className="btn btn-primary mt-5 no-underline">{t('home.viewAll')}<Icon name="arrow" size={16} className="flip-rtl" /></Link>
          </div>
        </div>


      <div className="rv-scroll mt-10 rounded-3xl border border-line bg-raised p-6 shadow-sm md:p-8">
        <h2 className="text-2xl">{ar ? 'ابعت دليلك لحد محتاجه' : 'Send Dalilak to someone who needs it'}</h2>
        <p className="mt-2 max-w-prose text-muted">
          {ar
            ? 'تعرف حد رايح يخلّص مصلحة قريب؟ ابعت له دليلك، يعرف الأوراق والخطوات قبل ما يروح، ويوفّر على نفسه مشوار زيادة.'
            : 'Know someone heading to a government office soon? Send them Dalilak so they know the documents and steps before they go — and skip the extra trip.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a
            className="btn btn-primary min-h-[44px] no-underline"
            href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackShare('whatsapp')}
          >
            {ar ? 'ابعت واتساب' : 'Send on WhatsApp'}
          </a>
          <button type="button" className="btn btn-ghost min-h-[44px]" onClick={copyShareLink}>
            {copied ? (ar ? 'اتنسخ الرابط ✓' : 'Link copied ✓') : (ar ? 'انسخ الرابط' : 'Copy link')}
          </button>
          <button type="button" className="btn btn-ghost min-h-[44px]" onClick={nativeShare}>
            <Icon name="share" size={18} />{ar ? 'شارك' : 'Share'}
          </button>
          <span className="text-sm font-semibold text-primary" dir="ltr">{shareUrl}</span>
        </div>
        <span className="sr-only" aria-live="polite">{copied ? (ar ? 'اتنسخ الرابط' : 'Link copied') : ''}</span>
      </div>

      <section aria-labelledby="faq-h" className="container-page pb-12">
        <h2 id="faq-h" className="mb-2 text-center text-2xl font-bold">{ar ? 'أسئلة شائعة' : 'Frequently asked questions'}</h2>
        <p className="mb-6 text-center text-muted">{ar ? 'إجابات سريعة قبل ما تروح المصلحة' : 'Quick answers before you head to the office'}</p>
        <div className="mx-auto grid max-w-3xl gap-3">
          {[
            {
              q: ar ? 'إزاي ألاقي الخدمة اللي محتاجها؟' : 'How do I find the service I need?',
              a: ar ? 'اكتب اسم الخدمة في البحث فوق — حتى بالعامية زي «بطاقة» أو «جواز سفر» — أو تصفّح التصنيفات، وهتوصل لصفحة الخدمة مباشرة.' : 'Type the service name in the search above — colloquial Arabic works too, like «بطاقة» or «جواز سفر» — or browse the categories to reach the service page directly.',
            },
            {
              q: ar ? 'أعرف منين الأوراق المطلوبة؟' : 'How do I know which documents are required?',
              a: ar ? 'كل خدمة فيها قائمة بالأوراق المطلوبة وخطوات التقديم. علّم على كل ورقة تجهّزها، واطبع القائمة أو احفظها PDF قبل ما تروح.' : 'Every service lists its required documents and steps. Tick off each document as you prepare it, then print the checklist or save it as a PDF before you go.',
            },
            {
              q: ar ? 'هل الرسوم المكتوبة نهائية؟' : 'Are the fees shown final?',
              a: ar ? 'الرسوم استرشادية وقد تتغيّر، فتأكّد دائمًا من الجهة الرسمية — هتلاقي رابطها الرسمي داخل صفحة كل خدمة.' : 'Fees are approximate and may change, so always verify with the official authority — its official link is on every service page.',
            },
            {
              q: ar ? 'هل دليلك موقع حكومي رسمي؟' : 'Is Dalilak an official government website?',
              a: ar ? 'لا، دليلك دليل معلوماتي فقط وغير تابع لأي جهة حكومية. هدفنا نجهّزك بالأوراق والخطوات قبل ما تروح، والتقديم نفسه بيتم عند الجهة الرسمية.' : 'No. Dalilak is an informational guide only and is not affiliated with any government body. We help you prepare your documents and steps; the application itself is done with the official authority.',
            },
            {
              q: ar ? 'إزاي أحفظ خدمة هرجع لها بعدين؟' : 'How do I save a service to come back to?',
              a: ar ? 'اضغط «أضف إلى المفضلة» في صفحة الخدمة، وكمان آخر خدمات فتحتها بتظهر في الصفحة الرئيسية في قسم «كمّل من حيث وقفت» على نفس الجهاز.' : 'Tap “Add to favourites” on the service page. The last services you opened also appear on the homepage under “Continue where you left off” on the same device.',
            },
          ].map((f, i) => (
            <details key={i} className="group rounded-2xl border border-line bg-raised p-5 shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold [&::-webkit-details-marker]:hidden">
                <span>{f.q}</span>
                <span aria-hidden="true" className="shrink-0 text-primary transition group-open:rotate-180"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

        <Disclaimer className="rv-scroll mt-12 max-w-3xl" />
      </section>

      <div className="giant-name" aria-hidden="true"><span>{ar ? 'دليلك' : 'Dalilak'}</span></div>
    </div>
  );
}
