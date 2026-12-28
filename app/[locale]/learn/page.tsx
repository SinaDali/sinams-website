import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { COPY, isLocale } from '@/lib/i18n'
import SubPage from '@/components/SubPage'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return isLocale(locale) ? { title: `${COPY[locale].learnPage.title} · Sina Dali` } : {}
}

export default async function Learn({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const c = COPY[locale]
  return (
    <SubPage locale={locale} kicker={c.start.boxes[2].n} title={c.learnPage.title} intro={c.learnPage.intro} back={c.ui.back}>
      <ul className="stats">
        {c.learn.stats.map((st) => (<li key={st.label}><b>{st.n}</b><span>{st.label}</span></li>))}
      </ul>
      <h2 className="sub-h2">{c.learnPage.topicsTitle}</h2>
      <ul className="topics">{c.learnPage.topics.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="empty">
        <span className="pending" aria-hidden="true"><i /><i /><i /></span>
        <p>{c.learnPage.empty}</p>
      </div>
    </SubPage>
  )
}
