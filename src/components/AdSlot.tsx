import { Link } from 'react-router-dom';
import { config } from '../lib/config';
import { useLocale } from '../lib/useLocale';

/** Direct advertising space until an ad network is approved.
 *  Doubles as the advertiser lead-gen surface: a clear pitch + CTA to the
 *  advertise page, with a GA event per slot so we can see which placement
 *  actually pulls enquiries. No invented traffic figures or prices. */
export default function AdSlot({ id, className = '' }: { id: string; className?: string }) {
  const { lang, to } = useLocale();
  if (!config.adsEnabled) return null;
  const ar = lang === 'ar';
  return (
    <aside className={`ad-slot no-print ${className}`} data-enabled="true" data-slot={id} aria-label={ar ? 'إعلان' : 'Advertisement'}>
      <p className="m-0 text-xs font-semibold text-muted">{ar ? 'مساحة إعلانية متاحة' : 'Advertising space available'}</p>
      <p className="mx-auto mt-2 max-w-md font-semibold text-[color:var(--ink)]">
        {ar
          ? 'عندك مكتب أو خدمة بتساعد الناس تخلّص مصالحها؟ خليك قدامهم وهم بيدوروا على الخدمة.'
          : 'Run an office or service that helps people get paperwork done? Be in front of them while they search.'}
      </p>
      <Link
        to={to('/advertise')}
        className="btn btn-primary mt-3 no-underline"
        onClick={() => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'ad_slot_click', { slot: id })}
      >
        {ar ? 'أعلن معنا' : 'Advertise with us'}
      </Link>
    </aside>
  );
}
