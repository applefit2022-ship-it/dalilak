import { Link } from 'react-router-dom';
import { config } from '../lib/config';
import { useLocale } from '../lib/useLocale';

/** Direct advertising space: placeholder inviting advertisers to book this slot. */
export default function AdSlot({ id, className = '' }: { id: string; className?: string }) {
  const { lang, to } = useLocale();
  if (!config.adsEnabled) return null;
  const isAr = lang === 'ar';
  const label = isAr ? 'مساحة إعلانية متاحة — أعلن هنا' : 'Advertising space available — advertise here';
  return (
    <aside className={`ad-slot no-print ${className}`} data-enabled="true" data-slot={id} aria-label="Advertisement">
      <Link to={to('/advertise')}>{label}</Link>
    </aside>
  );
}
