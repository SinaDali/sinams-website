import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CHANNELS, COPY, isLocale } from '@/lib/i18n'
import SubPage from '@/components/SubPage'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? { title: `${COPY[locale].newsPage.title} · Sina Dali` } : {}
}

export default async function News({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const c = COPY[locale]
  return (
    <SubPage locale={locale} kicker={c.start.boxes[1].n} title={c.newsPage.title} intro={c.newsPage.intro} back={c.ui.back}>
      <div className="empty">
        <span className="pending" aria-hidden="true"><i /><i /><i /></span>
        <p>{c.newsPage.empty}</p>
        <a className="chip" href={CHANNELS.x.href} target="_blank" rel="noopener noreferrer">{c.newsPage.follow}<span className="sr"> ({c.ui.newTab})</span></a>
      </div>
    </SubPage>
  )
}
