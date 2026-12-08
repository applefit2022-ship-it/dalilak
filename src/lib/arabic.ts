/** Arabic-aware text normalisation used by search.
 *  - strips diacritics (tashkeel, superscript alef) and tatweel
 *  - folds alef variants (أ إ آ ٱ) to ا
 *  - folds ى → ي and ة → ه, ؤ → و, ئ → ي
 *  - converts Arabic-Indic / Persian digits to ASCII
 *  - lowercases Latin and collapses whitespace */
export function normalize(input: string): string {
  return (input || '')
    .normalize('NFKC')
    .replace(/[ً-ٰٟۖ-ۭ]/g, '')
    .replace(/ـ/g, '')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Egyptian colloquial search: filler words are ignored and common spoken
// terms map to the formal words used in service titles/summaries.
const STOP = new Set(['عايز','عاوز','عايزه','عاوزه','محتاج','محتاجه','ازاي','فين','اطلع','اعمل','اجدد','استخرج','استخراج','طلب','خدمه','من','في','على','الى','ال','دي','ده','ايه','لو','سمحت','دلوقتي'].map((w)=>normalize(w)));
const SYN: Record<string,string[]> = {
  'بطاقه':['بطاقه','رقم قومي'],
  'سواقه':['قياده'], 'رخصه':['رخصه','قياده','مركبه'],
  'عربيه':['سياره','مركبه','عربيه'],
  'فيش':['صحيفه','جنائيه','فيش'], 'تشبيه':['صحيفه','جنائيه'],
  'باسبور':['جواز سفر'], 'جواز':['جواز سفر','زواج'],
  'شهاده':['شهاده','مستخرج'], 'ميلاد':['ميلاد'],
  'قيد':['قيد','عائلي'], 'عائلي':['عائلي','اسره'],
  'تموين':['تموين'], 'عيش':['تموين'],
  'كهربا':['كهرباء'], 'ميه':['مياه'], 'غاز':['غاز'],
  'مخالفات':['مخالفات','مرور'], 'مرور':['مرور','مخالفات','رخصه'],
  'عقاري':['شهر عقاري','تسجيل'],
  'توكيل':['توكيل'], 'معاش':['معاش','تامينات'], 'تامين':['تامين','تامينات'],
  'جيش':['تجنيد','عسكريه'], 'تجنيد':['تجنيد','عسكريه'],
  'سفر':['سفر','جواز','تاشيره'], 'تاشيره':['تاشيره','سفر'],
  'شغل':['عمل','وظائف','توظيف'], 'وظيفه':['وظائف','عمل'],
  'فلوس':['مدفوعات','بنوك','محفظه'], 'محفظه':['محفظه','مدفوعات'],
  'نت':['انترنت','اتصالات'], 'موبايل':['محمول','اتصالات','خط'],
  'خط':['خط','محمول'], 'صحه':['صحه','طبي'], 'دكتور':['طبي','صحه'],
  'مدرسه':['تعليم','مدرسه'], 'جامعه':['جامعه','تعليم'],
  'سكن':['اسكان','سكن','شقه'], 'شقه':['اسكان','سكن'],
  'ضرايب':['ضرائب','ضريبه'], 'ضريبه':['ضرائب','ضريبه'],
};
export function matches(haystackNormalized: string, query: string): boolean {
  const tokens = normalize(query).split(' ').filter((t) => t && !STOP.has(t));
  if (!tokens.length) return true;
  return tokens.every((t) => {
    const alts = SYN[t] || [t];
    return alts.some((a) => haystackNormalized.includes(normalize(a)));
  });
}
