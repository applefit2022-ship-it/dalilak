import { useEffect, useRef } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useParams } from 'react-router-dom';
import { applyLang, isLang, storedLang } from '../i18n';
import { useLocale } from '../lib/useLocale';
import { installPressFeedback, loadGsap, prefersReduced } from '../lib/anim';
import Header from './Header';
import Footer from './Footer'; import Icon from './Icon';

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
      <Footer /> <nav className="bottom-nav" aria-label={t('nav.home')}><NavLink to={to('')} end><Icon name="building" /><span>{t('nav.home')}</span></NavLink><NavLink to={to('/services')}><Icon name="folder" /><span>{t('nav.services')}</span></NavLink><NavLink to={to('/governorates')}><Icon name="map" /><span>{t('nav.governorates')}</span></NavLink><NavLink to={to('/favorites')}><Icon name="heart" /><span>{t('nav.favorites')}</span></NavLink></nav>
    </>
  );
}
