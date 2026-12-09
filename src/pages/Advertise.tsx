import Seo from '../components/Seo';
import { config } from '../lib/config';
import { useLocale } from '../lib/useLocale';

export default function Advertise() {
  const { lang } = useLocale();
  const isAr = lang === 'ar';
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
        <p className="leading-8 text-muted">{isAr ? 'دليلك بيجمع 309 خدمة حكومية وغير حكومية في 20 قسم، والزائر بييجي وهو ناوي يخلص خدمة فعلًا. مناسب لمكاتب الخدمات والمحامين والمحاسبين وشركات الشحن والتوصيل.' : 'Dalilak brings together 309 government and non-government services across 20 categories, and visitors arrive intending to get a service done. It suits service offices, lawyers, accountants, and shipping and delivery companies.'}</p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.title} className="rounded-2xl border p-5" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
            <h2 className="mb-2 text-lg font-bold">{card.title}</h2>
            <p className="leading-7 text-muted">{card.text}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 max-w-3xl leading-8 text-muted">{isAr ? 'الأسعار حسب المساحة والمدة، وتتحدد بالاتفاق. الإعلانات موسومة بوضوح ولا تؤثر على ترتيب الخدمات أو محتواها.' : 'Prices depend on space and duration and are agreed individually. Advertisements are clearly labelled and do not affect service rankings or content.'}</p>
      {config.contactEmail && (
        <a href={`mailto:${config.contactEmail}`} className="btn btn-primary mt-6">
          {isAr ? 'تواصل للإعلان' : 'Contact us to advertise'}
        </a>
      )}
    </div>
  );
}
