import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DICTS, SECTIONS, isLocale } from '@/lib/i18n'
import CRT from '@/components/CRT'

const ICONS: Record<string, string> = {
  about: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  projects: 'M3 7h18v13H3zM8 7V4h8v3',
  builders: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11a3 3 0 1 0 0-6M3 20a6 6 0 0 1 12 0M15 14a6 6 0 0 1 6 6',
  learn: 'M2 8l10-5 10 5-10 5zM6 10v5c3 3 9 3 12 0v-5',
  news: 'M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5',
  contact: 'M4 5h16v12H8l-4 4z',
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = DICTS[locale]
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1 dir="ltr">Sina Dali</h1>
            <p className="sub">{t.heroSub}</p>
            <p className="slogan-line" dir="ltr">Community first. Loyalty always. Build forever.</p>
            <div className="acts">
              <Link className="btn primary" href={`/${locale}/projects`}>{t.ctaWork}</Link>
              <Link className="btn secondary" href={`/${locale}/contact`}>{t.ctaContact}</Link>
            </div>
          </div>
          <CRT headline="first post soon" label="A retro computer monitor showing Sina Dali's name" />
        </div>
      </section>

      <section className="find" aria-labelledby="find-title">
        <div className="wrap">
          <h2 id="find-title">{t.findTitle}</h2>
          <ul className="cards">
            {SECTIONS.map((s) => (
              <li key={s}>
                <Link className="card" href={`/${locale}/${s}`}>
                  <svg className="icon" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[s]} /></svg>
                  <span className="card-t">{t.nav[s]}</span>
                  <span className="card-d">{t.desc[s]}</span>
                  <svg className="icon arrow" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
