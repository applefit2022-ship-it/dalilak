import { Link } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import Seo from '../components/Seo';
import AdSlot from '../components/AdSlot';

const GUIDES = [
  {
    q: 'تنسيق الجامعات',
    ar: 'تنسيق الجامعات والقبول',
    en: 'University admission coordination',
    dAr: 'مواعيد وخطوات تنسيق القبول بالجامعات والمعاهد، والخدمات المرتبطة بها في موسم القبول.',
    dEn: 'Dates and steps for university and institute admission coordination, plus related services during admission season.',
  },
  {
    q: 'قرعة الحج',
    ar: 'قرعة الحج والعمرة',
    en: 'Hajj and Umrah lottery',
    dAr: 'التقديم في قرعة الحج والعمرة ومتابعة النتائج والخدمات المطلوبة قبل السفر.',
    dEn: 'Applying for the Hajj and Umrah lottery, following the results and the services needed before travel.',
  },
  {
    q: 'التقديم للمدارس',
    ar: 'التقديم للمدارس ورياض الأطفال',
    en: 'School and kindergarten applications',
    dAr: 'التقديم للمدارس ورياض الأطفال في المواعيد الموسمية، والأوراق والخطوات المطلوبة.',
    dEn: 'Seasonal applications for schools and kindergartens, with the required documents and steps.',
  },
  {
    q: 'تجديد رخصة',
    ar: 'تجديد الرخص',
    en: 'Licence renewal',
    dAr: 'تجديد رخصة القيادة ورخصة السيارة والخدمات المرورية المرتبطة بها.',
    dEn: 'Renewing driving licences and vehicle licences, plus related traffic services.',
  },
  {
    q: 'بطاقة الرقم القومي',
    ar: 'بطاقة الرقم القومي',
    en: 'National ID card',
    dAr: 'استخراج وتجديد بطاقة الرقم القومي وتحديث البيانات والأوراق المطلوبة.',
    dEn: 'Issuing and renewing the national ID card, updating details and the required documents.',
  },
  {
    q: 'جواز سفر',
    ar: 'جواز السفر',
    en: 'Passport',
    dAr: 'استخراج وتجديد جواز السفر والأوراق والخطوات المطلوبة.',
    dEn: 'Issuing and renewing a passport, with the required documents and steps.',
  },
];

export default function Guides() {
  const { lang, to } = useLocale();
  const ar = lang === 'ar';
  return (
    <div className="container-page py-12">
      <Seo
        title={ar ? 'أدلة موسمية' : 'Seasonal guides'}
        description={
          ar
            ? 'أدلة موسمية لأهم الخدمات الحكومية في مواعيدها، مثل تنسيق الجامعات وقرعة الحج والتقديم للمدارس.'
            : 'Seasonal guides to key government services at the right time, such as university admission, the Hajj lottery and school applications.'
        }
        path="/guides"
      />
      <h1 className="text-2xl font-bold md:text-3xl">{ar ? 'أدلة موسمية' : 'Seasonal guides'}</h1>
      <p className="mt-3 max-w-2xl text-ink/70">
        {ar
          ? 'خدمات بتتطلب في مواسم ومواعيد معينة من السنة. اختر الدليل المناسب وشوف الخدمات المرتبطة به.'
          : 'Services that are needed at particular times of year. Choose a guide to see the related services.'}
      </p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GUIDES.map((g) => (
          <Link
            key={g.q}
            to={`${to('/services')}?q=${encodeURIComponent(g.q)}`}
            className="flex flex-col rounded-2xl border border-ink/10 bg-white p-6 no-underline shadow-sm transition hover:shadow-md"
          >
            <h2 className="text-xl font-bold">{ar ? g.ar : g.en}</h2>
            <p className="mt-2 flex-1 text-ink/70">{ar ? g.dAr : g.dEn}</p>
            <span className="btn btn-primary mt-5 self-start">{ar ? 'شوف الخدمات' : 'See services'}</span>
          </Link>
        ))}
      </div>
      <AdSlot id="guides-bottom" />
    </div>
  );
}
