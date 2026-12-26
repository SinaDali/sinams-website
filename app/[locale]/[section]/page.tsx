import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DICTS, LOCALES, SECTIONS, isLocale, type Section } from '@/lib/i18n'

const isSection = (s: string): s is Section => (SECTIONS as readonly string[]).includes(s)

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SECTIONS.map((section) => ({ locale, section })))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; section: string }> }): Promise<Metadata> {
  const { locale, section } = await params
  if (!isLocale(locale) || !isSection(section)) return {}
  return { title: DICTS[locale].nav[section] }
}

export default async function SectionPage({ params }: { params: Promise<{ locale: string; section: string }> }) {
  const { locale, section } = await params
  if (!isLocale(locale) || !isSection(section)) notFound()
  const t = DICTS[locale]
  return (
    <section className="page">
      <div className="wrap">
        <h1>{t.nav[section]}</h1>
        <p className="lead">{t.desc[section]}</p>
        <div className="soon">
          <span className="blink" aria-hidden="true" />
          <p>{t.soon}</p>
        </div>
        <Link className="btn secondary" href={`/${locale}`}>{t.back}</Link>
      </div>
    </section>
  )
}
