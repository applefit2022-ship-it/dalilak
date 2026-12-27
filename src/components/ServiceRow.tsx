import { Link } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import { pick, type Category, type Service } from '../lib/types';
import { categoryImage } from '../lib/images';
import Icon from './Icon';

export default function ServiceRow({ service, category, className = '' }: { service: Service; category?: Category; className?: string }) {
  const { to, lang } = useLocale();
  return (
    <Link to={to(`/services/${service.slug}`)} className={`row-link ${className}`} data-service-row>
      <img className="row-thumb" src={categoryImage(service.category)} alt="" loading="lazy" decoding="async" width={160} height={160} />
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-ink">{pick(service, 'title', lang)}</span>
        <span className="mt-0.5 block line-clamp-2 text-sm text-muted">{pick(service, 'summary', lang)}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          {category && <span className="font-semibold text-[color:var(--gold-ink)]">{pick(category, 'title', lang)}</span>}
          {service.documents?.length > 0 && (
            <span className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">
              {lang === 'ar' ? `${service.documents.length} ورقة مطلوبة` : `${service.documents.length} documents needed`}
            </span>
          )}
          {service.popular && (
            <span className="rounded-full bg-gold-soft px-2 py-0.5 font-semibold text-[color:var(--gold-ink)]">
              {lang === 'ar' ? 'الأكثر طلبًا' : 'Most requested'}
            </span>
          )}
        </span>
      </span>
      <Icon name="arrow" className="row-arrow flip-rtl" size={20} />
    </Link>
  );
}
