import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import { useAuth } from '../lib/auth';
import { loadGsap, prefersReduced, spin, staggerIn, inlineStart } from '../lib/anim';
import Icon from './Icon';

function Logo() {
  const { t } = useLocale();
  return (
    <span className="flex items-center gap-2.5">
      <svg className="logo-mark" width="40" height="40" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="dalilak-logo-gradient" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#5b21b6" />
            <stop offset="0.58" stopColor="#9333ea" />
            <stop offset="1" stopColor="#db2777" />
          </linearGradient>
        </defs>
        <path d="M32 60S13.5 43.8 13.5 27.5a18.5 18.5 0 1 1 37 0C50.5 43.8 32 60 32 60Z" fill="url(#dalilak-logo-gradient)" />
        <circle cx="32" cy="27.5" r="11" fill="#fff" />
        <path d="m25.8 27.8 4.2 4.2 8.4-9" fill="none" stroke="#16a34a" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="brand-name text-[1.35rem] leading-none tracking-tight">{t('brand.name')}</span>
    </span>
  );
}

export default function Header() {
  const { t, lang, to } = useLocale();
  const { user, isAdmin, signOut, enabled } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light');
  const themeIcon = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // path with the language segment swapped
  const rest = loc.pathname.replace(/^\/(ar|en)(?=\/|$)/, '') || '';
  const otherLang = lang === 'ar' ? 'en' : 'ar';
  const switchTo = `/${otherLang}${rest}${loc.search}${loc.hash}`;

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  useEffect(() => {
    if (!open || prefersReduced() || !menu.current) return;
    let dead = false;
    loadGsap().then((g) => {
      if (dead || !menu.current) return;
      staggerIn(g, menu.current.querySelectorAll('a,button'), { x: inlineStart(14), y: 0, stagger: 0.04 });
    });
    return () => { dead = true; };
  }, [open]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('dalilak.theme', next); } catch { /* ignore */ }
    setTheme(next);
    spin(themeIcon.current, 120);
  };

  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold no-underline transition-colors ${isActive ? 'text-primary bg-primary-soft' : 'text-ink hover:bg-raised'}`;

  const nav = (
    <>
      <NavLink to={to('')} end className={link}>{t('nav.home')}</NavLink>
      <NavLink to={to('/services')} className={link}>{t('nav.services')}</NavLink>
      <NavLink to={to('/guides')} className={link}>{t('nav.guides')}</NavLink>
      <NavLink to={to('/articles')} className={link}>{t('nav.articles')}</NavLink>      <NavLink to={to('/governorates')} className={link}>{t('nav.governorates')}</NavLink>
      <NavLink to={to('/favorites')} className={link}>{t('nav.favorites')}</NavLink>
      <NavLink to={to('/about')} className={link}>{t('nav.about')}</NavLink>
      <NavLink to={to('/contact')} className={link}>{t('nav.contact')}</NavLink>
      {isAdmin && <NavLink to={to('/admin')} className={link}>{t('nav.admin')}</NavLink>}
    </>
  );

  return (
    <header role="banner" className="no-print sticky top-0 z-40 border-b border-line bg-[color:var(--bg)]/90 backdrop-blur supports-[backdrop-filter]:bg-[color:var(--bg)]/80">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link to={to('')} aria-label={t('brand.full')} className="no-underline text-ink"><Logo /></Link>

        <nav aria-label={t('nav.main')} className="hidden items-center gap-1 lg:flex">{nav}</nav>

        <div className="flex items-center gap-1.5">
          <Link to={switchTo} hrefLang={otherLang} lang={otherLang} className="btn btn-ghost btn-sm no-underline" aria-label={t('nav.language')} data-press>
            <Icon name="globe" size={18} /><span>{t('nav.langName')}</span>
          </Link>
          <button type="button" className="btn btn-quiet" onClick={toggleTheme} aria-label={t('nav.theme')} aria-pressed={theme === 'dark'} data-press>
            <span ref={themeIcon} className="grid"><Icon name={theme === 'dark' ? 'sun' : 'moon'} /></span>
          </button>
          {enabled && (user ? (
            <button type="button" className="btn btn-ghost btn-sm hidden sm:inline-flex" onClick={() => signOut()}>{t('nav.logout')}</button>
          ) : (
            <Link to={to('/login')} className="btn btn-primary btn-sm hidden no-underline sm:inline-flex">{t('nav.login')}</Link>
          ))}
          <button type="button" className="btn btn-quiet lg:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? t('nav.closeMenu') : t('nav.menu')} onClick={() => setOpen((v) => !v)}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" ref={menu} className="border-t border-line bg-[color:var(--bg)] lg:hidden">
          <nav aria-label={t('nav.main')} className="container-page flex flex-col gap-1 py-3">
            {nav}
            {enabled && (user
              ? <button type="button" className="btn btn-ghost mt-2" onClick={() => signOut()}>{t('nav.logout')}</button>
              : <div className="mt-2 flex gap-2"><Link to={to('/login')} className="btn btn-primary flex-1 no-underline">{t('nav.login')}</Link><Link to={to('/signup')} className="btn btn-ghost flex-1 no-underline">{t('nav.signup')}</Link></div>)}
          </nav>
        </div>
      )}
    </header>
  );
}
