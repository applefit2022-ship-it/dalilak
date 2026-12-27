import { Link } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import AdSlot from './AdSlot';

export default function Footer() {
  const { t, lang, to } = useLocale();
  return (
    <footer role="contentinfo" className="no-print mt-20 border-t border-line bg-raised">
      <div className="container-page py-10">
        <AdSlot id="footer" className="mb-8" />
        <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="text-lg font-semibold">{t('brand.name')}</p>
            <p className="mt-1 max-w-prose text-sm text-muted">{t('brand.tagline')}</p>
            <p className="mt-4 max-w-prose rounded-lg border border-line bg-surface p-3 text-sm" role="note">{t('disclaimer.footer')}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href="https://www.instagram.com/dalilak.services/" target="_blank" rel="noopener noreferrer"
                onClick={() => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'instagram_click')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-primary no-underline hover:border-primary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" /></svg>
                {lang === 'ar' ? 'تابعنا على إنستجرام @dalilak.services' : 'Follow us on Instagram @dalilak.services'}
              </a>
              <a href="https://www.tiktok.com/@applefit5" target="_blank" rel="noopener noreferrer"
                onClick={() => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'tiktok_click')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-primary no-underline hover:border-primary">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" /></svg>
                {lang === 'ar' ? 'شوف فيديوهاتنا على تيك توك' : 'Watch our videos on TikTok'}
              </a>
            </div>
          </div>
          <nav aria-label={t('footer.explore')}>
            <p className="text-sm font-semibold">{t('footer.explore')}</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link className="text-muted hover:text-primary" to={to('/services')}>{t('nav.services')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/guides')}>{t('nav.guides')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/articles')}>{t('nav.articles')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/governorates')}>{t('nav.governorates')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/favorites')}>{t('nav.favorites')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/about')}>{t('nav.about')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/contact')}>{t('nav.contact')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/advertise')}>{lang === 'ar' ? 'أعلن معنا' : 'Advertise with us'}</Link></li>
            </ul>
          </nav>
          <nav aria-label={t('footer.legal')}>
            <p className="text-sm font-semibold">{t('footer.legal')}</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link className="text-muted hover:text-primary" to={to('/privacy')}>{t('footer.privacy')}</Link></li>
              <li><Link className="text-muted hover:text-primary" to={to('/terms')}>{t('footer.terms')}</Link></li>
            </ul>
          </nav>
        </div>
        <p className="mt-8 border-t border-line pt-5 text-xs text-muted">{t('footer.rights', { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
