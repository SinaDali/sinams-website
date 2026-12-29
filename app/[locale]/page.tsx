import { notFound } from 'next/navigation'
import { ALLIES, CHANNELS, COPY, ZAX_LINKS, isLocale, type Locale } from '@/lib/i18n'
import Sky from '@/components/Sky'
import CopyButton from '@/components/CopyButton'
import Gallery from '@/components/Gallery'
import { COLLECTION } from '@/lib/gallery'

const Arrow = () => (
  <svg className="icon ext" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
)

function Ext({ href, children, className = 'chip', hint }: { href: string; children: React.ReactNode; className?: string; hint: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}<span className="sr"> ({hint})</span>
    </a>
  )
}

// card side per world: 0 = left, 1 = right (mirrored automatically in Persian).
// Home and collection are composed around the centre and ignore it.
const SIDES = [0, 1, 0, 1, 0, 1, 0, 1]

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const c = COPY[locale as Locale]
  const hint = c.ui.newTab
  const side = (i: number) => (SIDES[i] ? 'w right' : 'w left')

  return (
    <>
      <Sky locale={locale as Locale} sides={SIDES} />

      <section className="w hero" id="home" aria-labelledby="h-home">
        <div className="hero-copy">
          <p className="kicker" data-anim="fade">{c.home.kicker}</p>
          <h1 id="h-home" className="name" dir="ltr" data-anim="chars">{c.home.title}</h1>
          <p className="lead" data-anim="fade">{c.home.line}</p>
          <div className="actions" data-anim="fade">
            <a className="btn primary" href="#about" data-goto="1">{c.home.start}</a>
            <a className="btn" href="#contact" data-goto="7">{c.home.contact}</a>
          </div>
        </div>
        <p className="cue" aria-hidden="true"><span className="mouse"><i /></span>{c.home.cue}</p>
      </section>

      <section className={side(1)} id="about" aria-labelledby="h-about">
        <p className="hint" aria-hidden="true"><svg className="icon" width="16" height="16" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4.5h-4.5" /></svg>{c.ui.spin}</p>
        <div className="card">
          <h2 id="h-about" data-anim="words">{c.about.title}</h2>
          <p data-anim="fade">{c.about.body}</p>
          <blockquote data-anim="fade">{c.about.quote}</blockquote>
          <ul className="stats" data-anim="list">
            {c.about.stats.map((s) => <li key={s.label}><b>{s.n}</b><span>{s.label}</span></li>)}
          </ul>
          <p className="note" data-anim="fade">
            <svg className="icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 8l10 5 10-5-10-5ZM6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5" /></svg>
            {c.about.cert}
          </p>
        </div>
      </section>

      <section className={side(2)} id="journey" aria-labelledby="h-journey">
        <div className="card">
          <h2 id="h-journey" data-anim="words">{c.journey.title}</h2>
          <ol className="timeline" data-anim="list">
            {c.journey.steps.map((s) => (
              <li key={s.when}>
                <b>{s.when}</b>
                <div><strong>{s.title}</strong><span>{s.text}</span></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={side(3)} id="zax" aria-labelledby="h-zax">
        <div className="card">
          <h2 id="h-zax" data-anim="words">{c.zax.title}</h2>
          <p data-anim="fade">{c.zax.body}</p>
          <ul className="points" data-anim="list">
            {c.zax.points.map((p) => <li key={p}>{p}</li>)}
          </ul>
          <div className="links" data-anim="fade">
            {ZAX_LINKS.map((l) => <Ext key={l.href} href={l.href} hint={hint}><span dir="ltr">{l.label}</span><Arrow /></Ext>)}
          </div>
        </div>
      </section>

      <section className={side(4)} id="work" aria-labelledby="h-work">
        <div className="card">
          <h2 id="h-work" data-anim="words">{c.work.title}</h2>
          <p data-anim="fade">{c.work.body}</p>
          <div className="projects" data-anim="list">
            {c.work.items.map((w) => (
              <article key={w.name} className="project">
                <p className="role">{w.role}</p>
                <h3 dir="ltr">{w.name}</h3>
                <p>{w.text}</p>
                <div className="links">
                  {w.links.map((l) => <Ext key={l.href} href={l.href} hint={hint}><span dir="ltr">{l.label}</span><Arrow /></Ext>)}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="w show" id="collection" aria-labelledby="h-collection">
        <div className="show-head">
          <h2 id="h-collection" data-anim="words">{c.collection.title}</h2>
          <p data-anim="fade">{c.collection.body}{COLLECTION.some((p) => !p.src) && <> <b>{c.collection.soon}</b></>}</p>
        </div>
        <Gallery locale={locale as Locale} />
      </section>

      <section className={side(6)} id="services" aria-labelledby="h-services">
        <div className="card">
          <h2 id="h-services" data-anim="words">{c.services.title}</h2>
          <ul className="services" data-anim="list">
            {c.services.items.map((s) => <li key={s.title}><strong>{s.title}</strong><span>{s.text}</span></li>)}
          </ul>
          <p className="small" data-anim="fade">{c.services.netTitle}</p>
          <ul className="allies" data-anim="list">
            {ALLIES.map((a) => (
              <li key={a.handle}><Ext href={`https://x.com/${a.handle}`} hint={hint}><span dir="ltr">{a.name}</span></Ext></li>
            ))}
            <li><span className="chip ghost">{c.services.more}</span></li>
          </ul>
          <p className="note" data-anim="fade">{c.services.edu}</p>
        </div>
      </section>

      <section className={side(7)} id="contact" aria-labelledby="h-contact">
        <div className="card">
          <h2 id="h-contact" data-anim="words">{c.contact.title}</h2>
          <p data-anim="fade">{c.contact.body}</p>
          <div className="channels" data-anim="list">
            <Ext className="channel" href={CHANNELS.x.href} hint={hint}><b>X</b><span dir="ltr">{CHANNELS.x.handle}</span><Arrow /></Ext>
            <Ext className="channel" href={CHANNELS.telegram.href} hint={hint}><b>Telegram</b><span dir="ltr">{CHANNELS.telegram.handle}</span><Arrow /></Ext>
            <CopyButton value={CHANNELS.discord.handle} label="Discord" hint={c.ui.copyHint} copied={c.ui.copied} />
          </div>
          <footer className="foot" data-anim="fade">
            <span>{c.contact.copyright}</span>
            <a href="#home" data-goto="0">{c.ui.top}</a>
          </footer>
        </div>
      </section>
    </>
  )
}
