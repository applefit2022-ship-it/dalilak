import { Link, useParams } from 'react-router-dom';
import { useLocale } from '../lib/useLocale';
import Seo from '../components/Seo';
import AdSlot from '../components/AdSlot';

const ARTICLES = [
  {
    slug: 'passport-fees-egypt',
    q: 'جواز سفر',
    ar: 'رسوم استخراج جواز السفر في مصر',
    en: 'Egyptian passport fees',
    dAr: 'تعرف على رسوم استخراج جواز السفر المصري الأساسية والإضافية والأوراق المطلوبة قبل التوجه إلى مصلحة الجوازات.',
    bodyAr: [
      'تبلغ الرسوم الأساسية لاستخراج جواز السفر المصري 705 جنيهات، وقد تضاف 100 جنيه أو 500 جنيه بحسب الحالة ونوع الخدمة وسرعة الاستلام، لذلك من الأفضل تجهيز مبلغ إضافي تحسبا لأي رسوم أخرى.',
      'تشمل الأوراق المطلوبة عادة بطاقة الرقم القومي سارية، وصورا شخصية حديثة بخلفية بيضاء، وشهادة المؤهل الدراسي إن لم تكن المهنة أو المؤهل مثبتا في البطاقة، إضافة إلى مستند الموقف من التجنيد للذكور في سن التجنيد.',
      'يتم تقديم الطلب في قسم الجوازات التابع لمحل الإقامة، ثم استلام الجواز في الموعد الذي تحدده الجهة. راجع صفحة الخدمة في دليلك لمعرفة الخطوات والجهة المختصة قبل الذهاب.',
    ],
  },
  {
    slug: 'national-id-documents',
    q: 'بطاقة الرقم القومي',
    ar: 'الأوراق المطلوبة لاستخراج بطاقة الرقم القومي',
    en: 'Documents for the Egyptian national ID card',
    dAr: 'الأوراق والشروط الأساسية لاستخراج بطاقة الرقم القومي لأول مرة أو تجديدها أو استخراج بدل فاقد.',
    bodyAr: [
      'لاستخراج بطاقة الرقم القومي لأول مرة تحتاج عادة إلى شهادة ميلاد مميكنة، واستمارة الرقم القومي، ومستند يثبت محل الإقامة، ومستند يثبت المهنة أو المؤهل الدراسي بحسب الحالة.',
      'عند التجديد أو استخراج بدل فاقد أو تالف، جهز البطاقة القديمة إن وجدت أو محضر الفقد عند الحاجة، مع أي مستندات تثبت التغييرات المطلوب إدخالها مثل الزواج أو تغيير محل الإقامة أو المهنة.',
      'تقدم الطلبات في مكاتب السجل المدني، وتختلف مدة الاستلام بحسب نوع الخدمة. تأكد من صحة البيانات قبل التوقيع، وراجع صفحة الخدمة في دليلك لمعرفة التفاصيل الأقرب لحالتك.',
    ],
  },
  {
    slug: 'criminal-record-fish',
    q: 'صحيفة الحالة الجنائية',
    ar: 'كيفية استخراج صحيفة الحالة الجنائية (الفيش)',
    en: 'How to obtain an Egyptian criminal record certificate',
    dAr: 'خطوات استخراج الفيش والتشبيه والأوراق المطلوبة والجهة التي يقدم إليها الطلب.',
    bodyAr: [
      'صحيفة الحالة الجنائية، المعروفة باسم الفيش والتشبيه، مستند يطلب غالبا عند التقديم لوظيفة أو بعض الإجراءات الرسمية، ويجب تحديد الجهة الموجهة إليها الصحيفة عند تقديم الطلب.',
      'تحتاج عادة إلى بطاقة رقم قومي سارية، ويتم أخذ بصمات الأصابع في قسم الشرطة أو الجهة المختصة بحسب محل الإقامة، مع سداد الرسوم المقررة للخدمة.',
      'بعد تقديم الطلب تستلم الصحيفة في الموعد المحدد من الجهة. احتفظ بصورة من الإيصال، وراجع صفحة الخدمة في دليلك لمعرفة أماكن التقديم والخطوات بالتفصيل.',
    ],
  },
  {
    slug: 'birth-certificate-egypt',
    q: 'شهادة ميلاد',
    ar: 'كيفية استخراج شهادة ميلاد مميكنة في مصر',
    en: 'How to obtain a computerised birth certificate in Egypt',
    dAr: 'طريقة استخراج شهادة ميلاد مميكنة من السجل المدني والأوراق التي قد تحتاج إليها.',
    bodyAr: [
      'يمكن استخراج شهادة الميلاد المميكنة من مكاتب السجل المدني، وهي مطلوبة في إجراءات كثيرة مثل استخراج بطاقة الرقم القومي والتقديم للمدارس والجامعات.',
      'جهز بطاقة الرقم القومي لمقدم الطلب، وبيانات صاحب الشهادة بدقة، وأي مستند يثبت صلة القرابة إذا كنت تستخرج الشهادة لشخص آخر، ثم املأ النموذج المطلوب وسدد الرسوم.',
      'إذا ظهرت أي بيانات غير صحيحة في الشهادة، اسأل مكتب السجل المدني عن إجراءات التصحيح قبل استخدامها. راجع صفحة الخدمة في دليلك لمعرفة الجهات والخطوات.',
    ],
  },
  {
    slug: 'driving-licence-renewal',
    q: 'رخصة قيادة',
    ar: 'خطوات تجديد رخصة القيادة في مصر',
    en: 'Steps to renew a driving licence in Egypt',
    dAr: 'الأوراق والفحوصات الأساسية لتجديد رخصة القيادة وما يجب تجهيزه قبل التوجه إلى وحدة المرور.',
    bodyAr: [
      'يتم تجديد رخصة القيادة في وحدة المرور المختصة، ويشمل الإجراء عادة تقديم الرخصة المنتهية وبطاقة الرقم القومي وصور شخصية حديثة، مع سداد الرسوم والغرامات إن وجدت.',
      'قد يطلب إجراء كشف طبي يشمل النظر وفصيلة الدم بحسب نوع الرخصة وحالة صاحبها، كما يجب التأكد من عدم وجود مخالفات أو موانع تمنع إتمام التجديد.',
      'ابدأ إجراءات التجديد قبل انتهاء الرخصة كلما أمكن لتجنب الغرامات وتعطيل القيادة. راجع صفحة الخدمة في دليلك لمعرفة الخطوات والأوراق المطلوبة لحالتك.',
    ],
  },
  {
    slug: 'takaful-karama',
    q: 'تكافل وكرامة',
    ar: 'شروط التقديم في برنامج تكافل وكرامة',
    en: 'Eligibility for the Takaful and Karama programme',
    dAr: 'تعرف على الفئات المستهدفة من برنامج تكافل وكرامة والمستندات الأساسية للتقديم.',
    bodyAr: [
      'برنامج تكافل وكرامة دعم نقدي موجه للأسر الأكثر احتياجا، ويشمل فئات مثل الأسر التي لديها أطفال في مراحل التعليم، وكبار السن، والأشخاص ذوي الإعاقة، بحسب شروط البرنامج.',
      'عند التقديم جهز بطاقات الرقم القومي لأفراد الأسرة، وشهادات ميلاد الأطفال، وقسيمة الزواج أو مستندات الحالة الاجتماعية، وأي تقارير طبية أو مستندات تثبت الحالة عند الحاجة.',
      'يقدم الطلب من خلال الوحدة الاجتماعية التابعة لمحل الإقامة، ويخضع لبحث اجتماعي للتحقق من الاستحقاق. راجع صفحة الخدمة في دليلك لمعرفة الشروط والخطوات قبل التقديم.',
    ],
  },
];

export default function Articles() {
  const { slug } = useParams();
  const { lang: locale, to: localePath } = useLocale();
  const article = ARTICLES.find((item) => item.slug === slug);

  if (slug && !article) {
    return (
      <section className="container-page py-10">
        <Seo title="المقال غير موجود | دليلك" description="المقال المطلوب غير موجود في مقالات دليلك." path="/articles" />
        <h1 className="text-3xl font-extrabold">المقال غير موجود</h1>
        <Link to={localePath('/articles')} className="mt-4 inline-block font-bold text-brand-700">
          العودة إلى المقالات
        </Link>
      </section>
    );
  }

  if (article) {
    const title = locale === 'ar' ? article.ar : article.en;
    return (
      <section className="container-page py-10">
        <Seo title={`${title} | دليلك`} description={article.dAr} path={`/articles/${article.slug}`} />
        <article className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-extrabold leading-snug">{title}</h1>
          <p className="mt-3 text-lg text-slate-600">{article.dAr}</p>
          {article.bodyAr.map((paragraph) => (
            <p key={paragraph} className="mt-4 leading-8 text-slate-700">
              {paragraph}
            </p>
          ))}
          <Link
            to={`${localePath('/services')}?q=${encodeURIComponent(article.q)}`}
            className="mt-6 inline-block rounded-lg bg-brand-600 px-5 py-2.5 font-bold text-white hover:bg-brand-700"
          >
            {locale === 'ar' ? 'عرض الخدمة المرتبطة' : 'View the related service'}
          </Link>
        </article>
        <AdSlot id="article-bottom" />
      </section>
    );
  }

  return (
    <section className="container-page py-10">
      <Seo
        title="مقالات دليلك | أوراق ورسوم الخدمات"
        description="مقالات تشرح أوراق ورسوم وخطوات أهم الخدمات الحكومية في مصر."
        path="/articles"
      />
      <h1 className="text-3xl font-extrabold">{locale === 'ar' ? 'مقالات دليلك' : 'Dalilak articles'}</h1>
      <p className="mt-2 text-slate-600">
        {locale === 'ar'
          ? 'شرح مبسط لأوراق ورسوم وخطوات أهم الخدمات الحكومية في مصر.'
          : 'Simple guides to the documents, fees and steps for key Egyptian government services.'}
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ARTICLES.map((item) => (
          <Link key={item.slug} to={localePath(`/articles/${item.slug}`)} className="card block p-5 hover:border-brand-300">
            <h2 className="text-lg font-extrabold leading-snug">{locale === 'ar' ? item.ar : item.en}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.dAr}</p>
            <span className="mt-3 inline-block font-bold text-brand-700">
              {locale === 'ar' ? 'اقرأ المقال' : 'Read the article'}
            </span>
          </Link>
        ))}
      </div>
      <AdSlot id="articles-bottom" />
    </section>
  );
}
