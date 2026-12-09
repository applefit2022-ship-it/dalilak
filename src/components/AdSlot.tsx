import { config } from '../lib/config';
import { useLocale } from '../lib/useLocale';

/** Direct advertising space: placeholder inviting advertisers to book this slot. */
export default function AdSlot({ id, className = '' }: { id: string; className?: string }) {
  const { lang } = useLocale();
  if (!config.adsEnabled) return null;
  const isAr = lang === 'ar';
  const label = isAr ? 'مساحة إعلانية متاحة — أعلن هنا' : 'Advertising space available — advertise here';
  const subject = isAr ? 'إعلان على دليلك' : 'Advertise on Dalilak';
  return (
    <aside className={`ad-slot no-print ${className}`} data-enabled="true" data-slot={id} aria-label="Advertisement">
      {config.contactEmail ? (
        <a href={`mailto:${config.contactEmail}?subject=${encodeURIComponent(subject)}`}>{label}</a>
      ) : (
        label
      )}
    </aside>
  );
}
