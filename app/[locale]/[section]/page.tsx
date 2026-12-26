import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DICTS, LOCALES, SECTIONS, isLocale, type Section } from '@/lib/i18n'
import { About, Builders, Contact, Learn, News, Projects } from '@/components/Sections'

const isSection = (s: string): s is Section => (SECTIONS as readonly string[]).includes(s)
const VIEWS = { about: About, projects: Projects, builders: Builders, learn: Learn, news: News, contact: Contact }

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SECTIONS.map((section) => ({ locale, section })))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; section: string }> }): Promise<Metadata> {
  const { locale, section } = await params
  if (!isLocale(locale) || !isSection(section)) return {}
  return { title: DICTS[locale].nav[section], description: DICTS[locale].desc[section] }
}

export default async function SectionPage({ params }: { params: Promise<{ locale: string; section: string }> }) {
  const { locale, section } = await params
  if (!isLocale(locale) || !isSection(section)) notFound()
  const View = VIEWS[section]
  return (
    <div className={`page page-${section}`}>
      <div className="wrap narrow">
        <View locale={locale} />
      </div>
    </div>
  )
}
