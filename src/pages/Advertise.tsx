import Seo from '../components/Seo';
import { config } from '../lib/config';
import { useLocale } from '../lib/useLocale';
import { useCatalog } from '../lib/catalog';

export default function Advertise() {
  const { lang } = useLocale();
  const { catalog, loading } = useCatalog();
  const isAr = lang === 'ar';
  const services = catalog?.services ?? [];
  const categories = catalog?.categories ?? [];
  const popular = services.filter((s) => s.popular).length;
  const stats = [
    { n: loading ? '…' : services.length, label: isAr ? 'خدمة موثقة' : 'documented services' },
    { n: loading ? '…' : categories.length, label: isAr ? 'قسم' : 'categories' },
    { n: loading ? '…' : popular, label: isAr ? 'خدمة الأكثر طلبًا' : 'most-requested' },
  ];
  const audiences = isAr
    ? ['مكاتب الخدمات الحكومية', 'المحامون والمحاسبون', 'شركات الشحن والتوصيل', 'مراكز التدريب والترجمة']
    : ['Government-services offices', 'Lawyers and accountants', 'Shipping and delivery companies', 'Training and translation centres'];
  const enquiry = isAr
    ? 'الاسم / النشاط:\nالمساحة اللي تهمك:\nالمدة المطلوبة:\nرقم للتواصل:\n'
    : 'Name / business:\nSpace you are interested in:\nDuration:\nContact number:\n';
  const cards = isAr
    ? [
        { title: 'الصفحة الرئيسية', text: 'مساحة بارزة يراها كل زائر' },
        { title: 'صفحة الخدمة', text: 'بجانب الأوراق والخطوات، حيث يقرر المواطن' },
        { title: 'قائمة الخدمات', text: 'أثناء البحث والتصفح' },
        { title: 'الأدلة الموسمية', text: 'في مواسم التنسيق والحج والمدارس' },
      ]
    : [
        { title: 'Home page', text: 'A prominent space seen by every visitor' },
        { title: 'Service page', text: 'Beside the documents and steps, where citizens decide' },
        { title: 'Service list', text: 'While searching and browsing' },
        { title: 'Seasonal guides', text: 'During university admissions, Hajj and school seasons' },
      ];
  return (
    <div className="container-page py-12 md:py-16">
      <Seo
        title={isAr ? 'أعلن معنا' : 'Advertise with us'}
        description={isAr ? 'أعلن معنا في دليلك، حيث يأتي الزائر لإنجاز خدمة فعلًا.' : 'Advertise with us on Dalilak, where visitors arrive to get a service done.'}
        path="/advertise"
      />
      <div className="max-w-3xl">
        <h1 className="text-2xl md:text-3xl">{isAr ? 'أعلن معنا' : 'Advertise with us'}</h1>
        <span className="rule-gold mb-8 mt-3" />
        <p className="leading-8 text-muted">{isAr ? `دليلك بيجمع ${loading ? '…' : services.length} خدمة حكومية وغير حكومية في ${loading ? '…' : categories.length} قسم، والزائر بييجي وهو ناوي يخلص خدمة فعلًا. مناسب لمكاتب الخدمات والمحامين والمحاسبين وشركات الشحن والتوصيل.` : `Dalilak brings together ${loading ? '…' : services.length} government and non-government services across ${loading ? '…' : categories.length} categories, and visitors come intending to get something done. Ideal for service offices, lawyers, accountants, and shipping and delivery companies.`}</p>
      </div>
      <dl className="mt-8 grid max-w-3xl grid-cols-3 gap-3">
        {stats.map((st) => (
          <div key={st.label} className="rounded-xl border border-line bg-surface p-4 text-center">
            <dd className="text-2xl font-bold text-primary">{st.n}</dd>
            <dt className="mt-1 text-sm text-muted">{st.label}</dt>
          </div>
        ))}
      </dl>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.title} className="rounded-2xl border p-5" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
            <h2 className="mb-2 text-lg font-bold">{card.title}</h2>
            <p className="leading-7 text-muted">{card.text}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-10 text-xl font-bold">{isAr ? 'مين يقدر يعلن؟' : 'Who can advertise?'}</h2>
      <ul className="mt-4 flex list-none flex-wrap gap-2 p-0">
        {audiences.map((a) => (
          <li key={a} className="chip py-2">{a}</li>
        ))}
      </ul>
      <p className="mt-8 max-w-3xl leading-8 text-muted">{isAr ? 'الأسعار حسب المساحة والمدة، وتتحدد بالاتفاق. الإعلانات موسومة بوضوح ولا تؤثر على ترتيب الخدمات أو محتواها.' : 'Prices depend on the space and duration, and are agreed case by case. Ads are clearly labelled and never affect the ranking or content of services.'}</p>
      {config.contactEmail && (
        <a
          href={`mailto:${config.contactEmail}?subject=${encodeURIComponent(isAr ? 'إعلان على دليلك' : 'Advertise on Dalilak')}&body=${encodeURIComponent(enquiry)}`}
          className="btn btn-primary mt-6 no-underline"
          onClick={() => (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'advertise_click')}
        >
          {isAr ? 'تواصل للإعلان' : 'Contact us to advertise'}
        </a>
      )}
    </div>
  );
}
