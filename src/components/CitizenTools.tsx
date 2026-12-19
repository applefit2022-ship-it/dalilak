import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCatalog } from '../lib/catalog'
import { useLocale } from '../lib/useLocale'
import { matches, normalize } from '../lib/arabic'
import { pick, type Service } from '../lib/types'

export function AskDalilak() {
  const { lang, to } = useLocale()
  const { catalog } = useCatalog()
  const [query, setQuery] = useState('')
  const q = query.trim()

  const results = useMemo(() => {
    if (!q || !catalog) return []
    return catalog.services
      .filter((s) =>
        matches(
          normalize(
            `${s.title_ar} ${s.title_en} ${s.summary_ar ?? ''} ${s.summary_en ?? ''} ${s.slug.replace(/-/g, ' ')}`,
          ),
          q,
        ),
      )
      .slice(0, 3)
  }, [catalog, q])

  return (
    <section className="container-page py-10" aria-labelledby="ask-dalilak-h">
      <h2 id="ask-dalilak-h" className="text-2xl font-extrabold">
        {lang === 'ar' ? 'اسأل صاحبك الخبير' : 'Ask your expert friend'}
      </h2>
      <p className="text-muted mt-2">
        {lang === 'ar'
          ? 'اكتب سؤالك بالعامية، زي: عايز أطلع بطاقة، أو فيش وتشبيه.'
          : 'Ask in your own words, for example: I want to get an ID card, or a criminal record.'}
      </p>
      <input
        type="search"
        className="input mt-4"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={lang === 'ar' ? 'سؤالك إيه؟' : 'What is your question?'}
        aria-label={lang === 'ar' ? 'اسأل صاحبك الخبير' : 'Ask your expert friend'}
      />
      {q && results.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((s) => {
            const summary = pick(s, 'summary', lang)
            const fees = pick(s, 'fees', lang)
            return (
              <article key={s.id} className="rounded-xl border border-line bg-surface p-4">
                <h3 className="font-bold">{pick(s, 'title', lang)}</h3>
                {summary && <p className="text-muted mt-2 text-sm">{summary}</p>}
                {fees && <p className="mt-2 text-sm">{fees}</p>}
                <Link className="btn btn-ghost btn-sm mt-3" to={to(`/services/${s.slug}`)}>
                  {lang === 'ar' ? 'الأوراق والخطوات' : 'Documents and steps'}
                </Link>
              </article>
            )
          })}
        </div>
      )}
      {q && catalog && results.length === 0 && (
        <p className="text-muted mt-4">
          {lang === 'ar'
            ? 'مش لاقي خدمة مطابقة، جرّب كلمات أبسط.'
            : 'No matching service found. Try simpler words.'}
        </p>
      )}
    </section>
  )
}

export function ServiceTools({ service }: { service: Service }) {
  const { lang } = useLocale()
  const reminderKey = `dalilak.reminder.${service.slug}`
  const [reminderDate, setReminderDate] = useState(() => {
    try {
      return localStorage.getItem(reminderKey) ?? ''
    } catch {
      return ''
    }
  })
  const [selectedFees, setSelectedFees] = useState<number[]>([])
  const [governorate, setGovernorate] = useState('')

  const daysLeft = useMemo(() => {
    if (!reminderDate) return null
    const target = new Date(`${reminderDate}T00:00:00`)
    if (Number.isNaN(target.getTime())) return null
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return Math.round((target.getTime() - today.getTime()) / 86400000)
  }, [reminderDate])

  const feeAmounts = useMemo(() => {
    const feesText = pick(service, 'fees', lang) ?? ''
    const arabicDigits = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'
    const converted = feesText
      .replace(/[٠-٩۰-۹]/g, (ch) => String(arabicDigits.indexOf(ch) % 10))
      .replace(/٬/g, '')
      .replace(/٫/g, '.')
      .replace(/(\d),(?=\d{3}\b)/g, '$1')
    const numbers = (converted.match(/\d+(?:\.\d+)?/g) ?? [])
      .map(Number)
      .filter((n) => n > 0 && n < 10000000)
    return [...new Set(numbers)].slice(0, 8)
  }, [service, lang])

  const feesTotal = selectedFees.reduce((sum, amount) => sum + amount, 0)
  const location = pick(service, 'location', lang) || pick(service, 'title', lang)

  function onReminderChange(value: string) {
    setReminderDate(value)
    try {
      if (value) localStorage.setItem(reminderKey, value)
      else localStorage.removeItem(reminderKey)
    } catch {
      // Reminder still works for this visit if storage is unavailable.
    }
  }

  function downloadReminder() {
    if (!reminderDate) return
    const title = service.title_ar
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Dalilak//Renewal Reminder//AR',
      'BEGIN:VEVENT',
      `UID:${service.slug}-renewal@dalilak`,
      `DTSTART;VALUE=DATE:${reminderDate.replace(/-/g, '')}`,
      `SUMMARY:تجديد: ${title}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:تجديد: ${title}`,
      'TRIGGER:-P7D',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${service.slug}-reminder.ics`
    link.click()
    URL.revokeObjectURL(url)
  }

  function toggleFee(amount: number, checked: boolean) {
    setSelectedFees((current) =>
      checked ? [...current, amount] : current.filter((n) => n !== amount),
    )
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="service-tools-h">
      <h2 id="service-tools-h" className="font-extrabold">
        {lang === 'ar' ? 'أدوات تساعدك' : 'Tools to help you'}
      </h2>

      <div className="mt-4">
        <h3 className="font-bold">{lang === 'ar' ? 'تذكير بالتجديد' : 'Renewal reminder'}</h3>
        <input
          type="date"
          className="input mt-2"
          value={reminderDate}
          onChange={(e) => onReminderChange(e.target.value)}
          aria-label={lang === 'ar' ? 'تذكير بالتجديد' : 'Renewal reminder'}
        />
        {daysLeft !== null && (
          <p className="text-muted mt-2 text-sm">
            {lang === 'ar' ? `باقي ${daysLeft} يوم` : `${daysLeft} days left`}
          </p>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-sm mt-2"
          onClick={downloadReminder}
          disabled={!reminderDate}
        >
          {lang === 'ar' ? 'ضيفه لتقويم موبايلك' : 'Add it to your phone calendar'}
        </button>
      </div>

      {feeAmounts.length > 0 && (
        <div className="mt-5">
          <h3 className="font-bold">{lang === 'ar' ? 'حاسبة الرسوم' : 'Fee calculator'}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {feeAmounts.map((amount) => (
              <label key={amount} className="chip flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedFees.includes(amount)}
                  onChange={(e) => toggleFee(amount, e.target.checked)}
                />
                <span>{lang === 'ar' ? `${amount} جنيه` : `${amount} EGP`}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm font-bold">
            {lang === 'ar'
              ? `الإجمالي التقريبي: ${feesTotal} جنيه`
              : `Approximate total: ${feesTotal} EGP`}
          </p>
        </div>
      )}

      <div className="mt-5">
        <h3 className="font-bold">{lang === 'ar' ? 'أقرب مكتب ليك' : 'Nearest office to you'}</h3>
        <input
          type="text"
          className="input mt-2"
          value={governorate}
          onChange={(e) => setGovernorate(e.target.value)}
          placeholder={lang === 'ar' ? 'محافظتك أو مدينتك' : 'Your governorate or city'}
          aria-label={lang === 'ar' ? 'أقرب مكتب ليك' : 'Nearest office to you'}
        />
        <a
          className="btn btn-ghost btn-sm mt-2"
          href={`https://www.google.com/maps/search/${encodeURIComponent(location + ' ' + governorate)}`}
          target="_blank"
          rel="noreferrer"
        >
          {lang === 'ar' ? 'دور على الخريطة' : 'Search on the map'}
        </a>
      </div>
    </section>
  )
}
