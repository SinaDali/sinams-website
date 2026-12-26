import Link from 'next/link'
import { ALLIES, CHANNELS, CONTENT, type Link as L } from '@/lib/content'
import type { Locale } from '@/lib/i18n'
import CopyButton from './CopyButton'

const Ext = ({ href, children, className, hint }: { href: string; children: React.ReactNode; className?: string; hint: string }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">
    {children}
    <span className="sr"> ({hint})</span>
  </a>
)

const Arrow = () => (
  <svg className="icon ext" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
)

function Head({ kicker, title, intro }: { kicker?: string; title: string; intro?: string }) {
  return (
    <header className="phead rise">
      {kicker && <p className="kicker">{kicker}</p>}
      <h1>{title}</h1>
      {intro && <p className="lead">{intro}</p>}
    </header>
  )
}

export function About({ locale }: { locale: Locale }) {
  const c = CONTENT[locale].about
  return (
    <>
      <Head kicker={c.kicker} title={c.title} />
      <div className="prose rise d1">{c.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      <ul className="stats rise d2">
        {c.stats.map((s) => (
          <li key={s.label}><b>{s.n}</b><span>{s.label}</span></li>
        ))}
      </ul>
      <p className="cert rise d2">
        <svg className="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 13.5 7 22l5-3 5 3-1.5-8.5" /></svg>
        <span>{c.cert}</span>
      </p>
      <h2 className="h2">{c.journeyTitle}</h2>
      <ol className="journey">
        {c.journey.map((j) => (
          <li key={j.y} className={j.now ? 'now' : undefined}>
            <span className="y">{j.y}</span>
            <div><b>{j.t}</b><p>{j.d}</p></div>
          </li>
        ))}
      </ol>
    </>
  )
}

const LinkRow = ({ links, hint }: { links: L[]; hint: string }) => (
  <div className="links">
    {links.map((l) => (
      <Ext key={l.href} className="btn secondary sm" href={l.href} hint={hint}>
        <span dir="ltr">{l.label}</span><Arrow />
      </Ext>
    ))}
  </div>
)

export function Projects({ locale }: { locale: Locale }) {
  const c = CONTENT[locale].projects
  const hint = CONTENT[locale].contact.newTab
  return (
    <>
      <Head title={c.title} intro={c.intro} />
      <div className="projects">
        {c.items.map((p, i) => (
          <article key={p.name} className={`proj rise d${i + 1}`}>
            <div className="mark" aria-hidden="true">{p.mark}</div>
            <div className="proj-body">
              <p className="role">{p.role}</p>
              <h2 dir="ltr">{p.name}</h2>
              <p className="ptext">{p.text}</p>
              <LinkRow links={p.links} hint={hint} />
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

export function Builders({ locale }: { locale: Locale }) {
  const c = CONTENT[locale].builders
  const hint = CONTENT[locale].contact.newTab
  return (
    <>
      <Head title={c.title} intro={c.intro} />
      <section className="count rise d1" aria-label={`${c.count} ${c.countLabel}`}>
        <b dir="ltr">{c.count}</b>
        <div>
          <p>{c.countLabel}</p>
          <p className="muted">{c.known}:</p>
        </div>
      </section>
      <ul className="allies rise d2">
        {ALLIES.map((a) => (
          <li key={a.handle}>
            <Ext href={`https://x.com/${a.handle}`} hint={hint}>
              <span dir="ltr">{a.name}</span><small dir="ltr">@{a.handle}</small>
            </Ext>
          </li>
        ))}
        <li><span className="more">{c.more}</span></li>
      </ul>
      <h2 className="h2">{c.servicesTitle}</h2>
      <ul className="services">
        {c.services.map((s) => (
          <li key={s.t}><h3>{s.t}</h3><p>{s.d}</p></li>
        ))}
      </ul>
      <div className="band">
        <p>{c.ctaTitle}</p>
        <Link className="btn primary" href={`/${locale}/contact`}>{c.cta}</Link>
      </div>
    </>
  )
}

export function Learn({ locale }: { locale: Locale }) {
  const c = CONTENT[locale].learn
  return (
    <>
      <Head title={c.title} intro={c.intro} />
      <ul className="stats rise d1">
        {c.nums.map((s, i) => (
          <li key={s.label} className={i === 0 ? 'hl' : undefined}><b>{s.n}</b><span>{s.label}</span></li>
        ))}
      </ul>
      <h2 className="h2">{c.topicsTitle}</h2>
      <ul className="topics">{c.topics.map((t) => <li key={t}>{t}</li>)}</ul>
      <h2 className="h2">{c.lessonsTitle}</h2>
      <div className="empty"><span className="blink" aria-hidden="true" /><p>{c.empty}</p></div>
    </>
  )
}

export function News({ locale }: { locale: Locale }) {
  const c = CONTENT[locale].news
  const hint = CONTENT[locale].contact.newTab
  return (
    <>
      <Head title={c.title} intro={c.intro} />
      <div className="empty big rise d1">
        <span className="blink" aria-hidden="true" />
        <p>{c.empty}</p>
        <Ext className="btn secondary" href={CHANNELS.x.href} hint={hint}><span>{c.follow}</span><Arrow /></Ext>
      </div>
    </>
  )
}

export function Contact({ locale }: { locale: Locale }) {
  const c = CONTENT[locale].contact
  const tg = locale === 'fa' ? 'تلگرام' : CHANNELS.telegram.label
  const dc = locale === 'fa' ? 'دیسکورد' : CHANNELS.discord.label
  return (
    <>
      <Head title={c.title} intro={c.intro} />
      <div className="chan rise d1">
        <Ext className="ch" href={CHANNELS.x.href} hint={c.newTab}>
          <svg className="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l16 16M20 4 4 20" /></svg>
          <b>X</b><span className="handle" dir="ltr">{CHANNELS.x.handle}</span><Arrow />
        </Ext>
        <Ext className="ch" href={CHANNELS.telegram.href} hint={c.newTab}>
          <svg className="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m22 3-20 8 7 2 2 7 4-5 5 4z" /></svg>
          <b>{tg}</b><span className="handle" dir="ltr">{CHANNELS.telegram.handle}</span><Arrow />
        </Ext>
        <CopyButton value={CHANNELS.discord.handle} label={dc} hint={c.copy} copied={c.copied} />
      </div>
    </>
  )
}
