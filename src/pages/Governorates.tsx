import { Link, useParams } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import Seo from '../components/Seo';
import AdSlot from '../components/AdSlot';

const GOVS: [string, string, string][] = [
  ['cairo', 'القاهرة', 'Cairo'],
  ['giza', 'الجيزة', 'Giza'],
  ['alexandria', 'الإسكندرية', 'Alexandria'],
  ['dakahlia', 'الدقهلية', 'Dakahlia'],
  ['red-sea', 'البحر الأحمر', 'Red Sea'],
  ['beheira', 'البحيرة', 'Beheira'],
  ['faiyum', 'الفيوم', 'Faiyum'],
  ['gharbia', 'الغربية', 'Gharbia'],
  ['ismailia', 'الإسماعيلية', 'Ismailia'],
  ['menofia', 'المنوفية', 'Menofia'],
  ['minya', 'المنيا', 'Minya'],
  ['qalyubia', 'القليوبية', 'Qalyubia'],
  ['new-valley', 'الوادي الجديد', 'New Valley'],
  ['suez', 'السويس', 'Suez'],
  ['aswan', 'أسوان', 'Aswan'],
  ['asyut', 'أسيوط', 'Asyut'],
  ['beni-suef', 'بني سويف', 'Beni Suef'],
  ['port-said', 'بورسعيد', 'Port Said'],
  ['damietta', 'دمياط', 'Damietta'],
  ['sharqia', 'الشرقية', 'Sharqia'],
  ['south-sinai', 'جنوب سيناء', 'South Sinai'],
  ['kafr-el-sheikh', 'كفر الشيخ', 'Kafr El Sheikh'],
  ['matrouh', 'مطروح', 'Matrouh'],
  ['luxor', 'الأقصر', 'Luxor'],
  ['qena', 'قنا', 'Qena'],
  ['north-sinai', 'شمال سيناء', 'North Sinai'],
  ['sohag', 'سوهاج', 'Sohag'],
];

const TOP = ['بطاقة الرقم القومي', 'جواز سفر', 'شهادة ميلاد', 'فيش', 'تجديد رخصة قيادة', 'تكافل وكرامة'];

export default function Governorates() {
  const { slug } = useParams();
  const { lang, to } = useLocale();

  if (slug) {
    const gov = GOVS.find((g) => g[0] === slug);
    if (!gov) {
      return (
        <section className="container-page py-10">
          <h1 className="text-3xl font-black">المحافظة غير موجودة</h1>
        </section>
      );
    }
    const name = lang === 'ar' ? gov[1] : gov[2];
    return (
      <section className="container-page py-10">
        <Seo title={`خدمات ${name} | دليلك`} description={`دليل الخدمات الحكومية في محافظة ${name}: الأوراق المطلوبة والخطوات والرسوم لأهم الخدمات.`} path={`/governorates/${gov[0]}`} />
        <h1 className="text-3xl font-black">خدمات محافظة {name}</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOP.map((top) => (
            <Link key={top} to={to(`/services?q=${encodeURIComponent(top)}`)} className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <h2 className="text-lg font-bold">{top} في {name}</h2>
            </Link>
          ))}
        </div>
        <a className="mt-6 inline-block font-semibold text-primary hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`مصلحة حكومية ${gov[1]}`)}`} target="_blank" rel="noreferrer">
          أقرب مصلحة حكومية في {name}
        </a>
        <AdSlot id="governorate-bottom" />
      </section>
    );
  }

  return (
    <section className="container-page py-10">
      <Seo title="خدمات المحافظات | دليلك" description="تصفح الخدمات الحكومية في جميع محافظات مصر: الأوراق المطلوبة والخطوات والرسوم." path="/governorates" />
      <h1 className="text-3xl font-black">خدمات المحافظات</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GOVS.map(([govSlug, ar, en]) => (
          <Link key={govSlug} to={to(`/governorates/${govSlug}`)} className="card block p-5 transition hover:-translate-y-0.5 hover:shadow-md">
            <h2 className="text-lg font-bold">{lang === 'ar' ? ar : en}</h2>
          </Link>
        ))}
      </div>
      <AdSlot id="governorates-bottom" />
    </section>
  );
}
