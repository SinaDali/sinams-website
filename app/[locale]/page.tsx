import { notFound } from 'next/navigation'
import { ALLIES, CHANNELS, COPY, isLocale } from '@/lib/i18n'
import CopyButton from '@/components/CopyButton'
import Experience from '@/components/Experience'

const Arrow = () => (
  <svg className="icon ext" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
)

function Ext({ href, children, hint, className }: { href: string; children: React.ReactNode; hint: string; className?: string }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr"> ({hint})</span>
    </a>
  )
}

const num = (v: string, word: string) => (/[\u0600-\u06FF]/.test(word) ? v.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]) : v)

function Tag({ n, label, word }: { n: number; label: string; word: string }) {
  return (
    <p className="tag" data-anim="tag">
      <svg className="tag-link" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" /></svg>
      <span>{word} {num(String(n).padStart(2, '0'), word)}</span>
      <span className="tag-sep" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const c = COPY[locale]
  const hint = c.ui.newTab
  return (
    <>
      <section className="ch ch-start" id="start" data-ch="0" aria-labelledby="h-start">
        <div className="pin">
          <div className="txt">
            <p className="kicker" data-anim="scramble">{c.start.kicker}</p>
            <h1 id="h-start" className="hero-title" dir="ltr" data-anim="chars">{c.start.title}</h1>
            <p className="slogan" data-anim="words">{c.start.slogan}</p>
            <ul className="doors" data-anim="list">
              {c.start.boxes.map((b, k) => (
                <li key={b.n}>
                  <a className="door" href={k === 0 ? '#builder' : `/${locale}/${k === 1 ? 'news' : 'learn'}`} data-goto={k === 0 ? 1 : undefined}>
                    <span className="door-n">{b.n}</span>
                    <span className="door-t">{b.t}</span>
                    <span className="door-d">{b.d}</span>
                    <span className="door-cta">{b.cta}<svg className="icon" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="cue" data-anim="fade"><span className="cue-line" aria-hidden="true" />{c.start.cue}</p>
          </div>
        </div>
      </section>

      <section className="ch" id="builder" data-ch="1" aria-labelledby="h-builder">
        <div className="pin">
          <div className="txt">
            <Tag n={1} label={c.ui.nav.builder} word={c.ui.link} />
            <h2 id="h-builder" data-anim="words">{c.builder.title}</h2>
            <p className="body" data-anim="fade">{c.builder.body}</p>
          </div>
        </div>
      </section>

      <section className="ch" id="since" data-ch="2" aria-labelledby="h-since">
        <div className="pin">
          <div className="txt">
            <Tag n={2} label={c.ui.nav.since} word={c.ui.link} />
            <h2 id="h-since" data-anim="words">{c.since.title}</h2>
            <p className="body" data-anim="fade">{c.since.body}</p>
            <ol className="steps" data-anim="list">
              {c.since.steps.map((st) => (
                <li key={st.y}><b>{st.y}</b><span>{st.t}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="ch" id="zax" data-ch="3" aria-labelledby="h-zax">
        <div className="pin">
          <div className="txt">
            <Tag n={3} label={c.ui.nav.zax} word={c.ui.link} />
            <h2 id="h-zax" data-anim="words">{c.zax.title}</h2>
            <p className="body" data-anim="fade">{c.zax.body}</p>
            <div className="links" data-anim="list">
              {c.zax.links.map((l) => (
                <Ext key={l.href} className="chip" href={l.href} hint={hint}><span dir="ltr">{l.label}</span><Arrow /></Ext>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ch" id="work" data-ch="4" aria-labelledby="h-work">
        <div className="pin">
          <div className="txt">
            <Tag n={4} label={c.ui.nav.work} word={c.ui.link} />
            <h2 id="h-work" data-anim="words">{c.work.title}</h2>
            <div className="works" data-anim="list">
              {c.work.items.map((w) => (
                <article key={w.name} className="work">
                  <p className="role">{w.role}</p>
                  <h3 dir="ltr">{w.name}</h3>
                  <p>{w.text}</p>
                  <div className="links">
                    {w.links.map((l) => (
                      <Ext key={l.href} className="chip" href={l.href} hint={hint}><span dir="ltr">{l.label}</span><Arrow /></Ext>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ch" id="network" data-ch="5" aria-labelledby="h-network">
        <div className="pin">
          <div className="txt">
            <Tag n={5} label={c.ui.nav.network} word={c.ui.link} />
            <h2 id="h-network"><span className="big-n" data-anim="count">{c.network.count}</span> <span data-anim="words">{c.network.title}</span></h2>
            <p className="body" data-anim="fade">{c.network.body}</p>
            <ul className="allies" data-anim="list">
              {ALLIES.map((a) => (
                <li key={a.handle}><Ext href={`https://x.com/${a.handle}`} hint={hint}><span dir="ltr">{a.name}</span></Ext></li>
              ))}
              <li className="more">{c.network.more}</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="ch" id="learn" data-ch="6" aria-labelledby="h-learn">
        <div className="pin">
          <div className="txt">
            <Tag n={6} label={c.ui.nav.learn} word={c.ui.link} />
            <h2 id="h-learn" data-anim="words">{c.learn.title}</h2>
            <ul className="stats" data-anim="list">
              {c.learn.stats.map((st) => (
                <li key={st.label}><b data-anim="count">{st.n}</b><span>{st.label}</span></li>
              ))}
            </ul>
            <p className="soon" data-anim="fade"><span className="pulse" aria-hidden="true" />{c.learn.soon}</p>
          </div>
        </div>
      </section>

      <section className="ch ch-end" id="contact" data-ch="7" aria-labelledby="h-contact">
        <div className="pin">
          <div className="txt">
            <Tag n={7} label={c.ui.nav.contact} word={c.ui.link} />
            <h2 id="h-contact" data-anim="words">{c.contact.title}</h2>
            <p className="body" data-anim="fade">{c.contact.body}</p>
            <div className="channels" data-anim="list">
              <Ext className="channel" href={CHANNELS.x.href} hint={hint}><b>X</b><span dir="ltr">{CHANNELS.x.handle}</span><Arrow /></Ext>
              <Ext className="channel" href={CHANNELS.telegram.href} hint={hint}><b>{c.contact.telegram}</b><span dir="ltr">{CHANNELS.telegram.handle}</span><Arrow /></Ext>
              <CopyButton value={CHANNELS.discord.handle} label={c.contact.discord} hint={c.ui.copy} copied={c.ui.copied} />
            </div>
            <footer className="foot">
              <span>{c.contact.rights}</span>
              <a href="#start" data-goto="0">{c.ui.top}</a>
            </footer>
          </div>
        </div>
      </section>

      <Experience locale={locale} />
    </>
  )
}
