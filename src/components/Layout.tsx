import { useEffect, useRef, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useParams } from 'react-router-dom';
import { applyLang, isLang, storedLang } from '../i18n';
import { useLocale } from '../lib/useLocale';
import { installPressFeedback, loadGsap, prefersReduced } from '../lib/anim';
import Header from './Header';
import Footer from './Footer';
import Icon from './Icon';

export default function Layout() {
  const { lang } = useParams();
  const loc = useLocation();

  // Unprefixed URLs such as /admin or /services/x → add the stored language prefix.
  if (!isLang(lang)) return <Navigate to={`/${storedLang()}${loc.pathname}${loc.search}${loc.hash}`} replace />;

  // Synchronous + idempotent: sets i18n language, <html lang/dir> and persists the choice.
  applyLang(lang);
  return <Shell />;
}

function Shell() {
  const { t, to } = useLocale();
  const loc = useLocation();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => installPressFeedback(), []);

  // Route transition: short fade/rise on the content area + scroll to top (or to #hash).
  useEffect(() => {
    if (loc.hash) { document.getElementById(loc.hash.slice(1))?.scrollIntoView(); }
    else window.scrollTo(0, 0);
    if (first.current) { first.current = false; return; }
    if (prefersReduced() || !main.current) return;
    let dead = false;
    loadGsap().then(({ gsap }) => {
      if (dead || !main.current) return;
      gsap.fromTo(main.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out', clearProps: 'transform,opacity' });
    });
    return () => { dead = true; };
  }, [loc.pathname]);

  return (
    <>
      <a href="#main" className="skip-link">{t('nav.skip')}</a>
      <Header />
      <main id="main" ref={main} tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
      <nav className="bottom-nav" aria-label="Bottom">
        <NavLink to={to('')} end><Icon name="building" size={22} /><span>{t('nav.home')}</span></NavLink>
        <NavLink to={to('/services')}><Icon name="folder" size={22} /><span>{t('nav.services')}</span></NavLink>
        <NavLink to={to('/governorates')}><Icon name="map" size={22} /><span>{t('nav.governorates')}</span></NavLink>
        <NavLink to={to('/favorites')}><Icon name="heart" size={22} /><span>{t('nav.favorites')}</span></NavLink>
      </nav>
      <ScrollChrome />
      <InstallPrompt />
    </>
  );
}

/** Back-to-top (long service lists) + reading progress on long-form pages.
 *  UI/UX Pro Max: navigation pattern + feedback; reduced-motion safe. */
function ScrollChrome() {
  const { lang } = useLocale();
  const loc = useLocation();
  const [show, setShow] = useState(false);
  const [prog, setProg] = useState(0);
  const longForm = /\/(articles|guides|services\/[^/]+)(\/|$)/.test(loc.pathname);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setShow(window.scrollY > 700);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProg(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [loc.pathname]);
  return (
    <>
      {longForm && prog > 0 && <div className="read-progress no-print" style={{ transform: `scaleX(${prog})` }} aria-hidden="true" />}
      <button type="button" className={`back-top no-print ${show ? 'show' : ''}`}
        aria-label={lang === 'ar' ? 'ارجع لأعلى الصفحة' : 'Back to top'} aria-hidden={!show} tabIndex={show ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' })}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
      </button>
    </>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'dalilak.installDismissedAt';
const DISMISS_DAYS = 14;

function ga(event: string) {
  (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', event);
}

/** "Install Dalilak" banner: turns one-time visitors into returning home-screen
 *  users. Android/desktop use the native install prompt; iOS Safari (which has
 *  no such prompt) gets share-sheet instructions. Hidden when already installed,
 *  on admin/auth pages, and for 14 days after dismissal. */
function InstallPrompt() {
  const { lang } = useLocale();
  const loc = useLocation();
  const ar = lang === 'ar';
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    try {
      const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (at && Date.now() - at < DISMISS_DAYS * 86400000) return;
    } catch { /* storage unavailable: still offer install */ }

    let timer = 0;
    const show = () => {
      timer = window.setTimeout(() => { setVisible(true); ga('install_prompt_shown'); }, 8000);
    };
    const onBip = (e: Event) => { e.preventDefault(); setDeferred(e as BeforeInstallPromptEvent); show(); };
    const onInstalled = () => { setVisible(false); setDeferred(null); ga('app_installed'); };
    window.addEventListener('beforeinstallprompt', onBip);
    window.addEventListener('appinstalled', onInstalled);

    // iOS Safari never fires beforeinstallprompt: detect it and explain manually.
    const ua = navigator.userAgent;
    const isIos = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    if (isIos) { setIos(true); show(); }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBip);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const raf = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  if (!visible || (!deferred && !ios)) return null;
  if (/\/(admin|login|signup|reset)(\/|$)/.test(loc.pathname)) return null;

  const dismiss = () => {
    setVisible(false);
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    ga('install_dismissed');
  };
  const install = async () => {
    if (!deferred) return;
    ga('install_click');
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    setVisible(false);
    if (outcome !== 'accepted') dismiss();
  };

  return (
    <div role="dialog" aria-label={ar ? 'تثبيت دليلك' : 'Install Dalilak'}
      className={`no-print fixed inset-x-3 bottom-[calc(5.4rem+env(safe-area-inset-bottom))] z-[60] rounded-2xl p-4 text-white shadow-2xl transition-all duration-500 md:inset-x-auto md:bottom-6 md:end-6 md:w-96 ${entered ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
      style={{ background: 'linear-gradient(135deg,#084e55,#0b6b74 55%,#0e8a7d)' }}>
      <button type="button" onClick={dismiss} aria-label={ar ? 'إغلاق' : 'Close'}
        className="absolute end-2 top-2 cursor-pointer border-0 bg-transparent p-1.5 text-white/80 hover:text-white">
        <Icon name="close" size={18} />
      </button>
      <div className="flex items-start gap-3 pe-6">
        <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" width={52} height={52}
          className="flex-none rounded-xl bg-white p-1" />
        <div className="min-w-0">
          <p className="m-0 font-bold">{ar ? 'خلّي صاحبك الخبير على موبايلك' : 'Keep your expert friend on your phone'}</p>
          <p className="m-0 mt-1 text-sm text-white/90">
            {ios
              ? (ar ? 'اضغط زر المشاركة في المتصفح، وبعدين «إضافة إلى الشاشة الرئيسية» عشان توصلك كل الخدمات بضغطة واحدة.' : 'Tap the browser share button, then “Add to Home Screen” for one-tap access to every service.')
              : (ar ? 'وصول سريع لكل الخدمات من شاشتك الرئيسية، من غير ما تدور على اللينك كل مرة.' : 'Quick access to every service from your home screen, without hunting for the link each time.')}
          </p>
        </div>
      </div>
      {!ios && (
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={install}
            className="flex-1 cursor-pointer rounded-xl border-0 bg-white px-4 py-2.5 font-bold text-[#084e55]">
            {ar ? 'تثبيت التطبيق' : 'Install app'}
          </button>
          <button type="button" onClick={dismiss}
            className="cursor-pointer rounded-xl border border-white/50 bg-transparent px-4 py-2.5 font-semibold text-white">
            {ar ? 'بعدين' : 'Later'}
          </button>
        </div>
      )}
    </div>
  );
}
