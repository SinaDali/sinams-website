'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { DICTS, LANG_NAMES, LOCALES, SECTIONS, type Locale } from '@/lib/i18n'
import { music } from './music'

const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
)
const I = {
  sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  on: 'M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
  off: 'M11 5 6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  menu: 'M4 7h16M4 12h16M4 17h16',
  x: 'M6 6l12 12M18 6 6 18',
  check: 'm5 12 5 5L20 7',
}

export default function Header({ locale }: { locale: Locale }) {
  const t = DICTS[locale]
  const path = usePathname() || `/${locale}`
  const rest = path.split('/').slice(2).join('/')
  const current = rest.split('/')[0] || ''

  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [sound, setSound] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    // Music starts with the visitor's first tap or key, unless they turned it off before.
    let muted = false
    try { muted = localStorage.getItem('music') === 'off' } catch {}
    const first = () => {
      if (!muted && !music.on) setSound(music.start())
      window.removeEventListener('pointerdown', first)
      window.removeEventListener('keydown', first)
    }
    if (!muted) {
      window.addEventListener('pointerdown', first)
      window.addEventListener('keydown', first)
    }
    setSound(music.on)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', first)
      window.removeEventListener('keydown', first)
    }
  }, [])

  useEffect(() => {
    if (!langOpen) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return
      if (e instanceof PointerEvent && langRef.current?.contains(e.target as Node)) return
      setLangOpen(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [langOpen])

  useEffect(() => {
    setMenuOpen(false)
  }, [path])

  useEffect(() => {
    document.body.classList.toggle('locked', menuOpen)
    if (!menuOpen) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menuOpen])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch {}
    window.dispatchEvent(new CustomEvent('themechange', { detail: next }))
  }

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (music.on) {
      music.stop()
      setSound(false)
      try { localStorage.setItem('music', 'off') } catch {}
    } else {
      setSound(music.start())
      try { localStorage.setItem('music', 'on') } catch {}
    }
  }

  const pickLang = (l: Locale) => {
    document.cookie = `locale=${l}; path=/; max-age=31536000; samesite=lax`
  }

  const links = SECTIONS.map((s) => ({ key: s, href: `/${locale}/${s}`, label: t.nav[s] }))

  return (
    <>
      <header className={`top${solid || menuOpen ? ' solid' : ''}`}>
        <div className="wrap top-in">
          <Link className="brand" href={`/${locale}`} dir="ltr">
            <span className="brand-dot" aria-hidden="true" />
            Sina Dali
          </Link>

          <nav className="nav" aria-label={t.menu}>
            {links.map((l) => (
              <Link key={l.key} href={l.href} aria-current={current === l.key ? 'page' : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="tools">
            <div className="lang" ref={langRef}>
              <button
                className="iconbtn wide"
                type="button"
                aria-haspopup="true"
                aria-expanded={langOpen}
                aria-controls="langlist"
                aria-label={`${t.language}: ${LANG_NAMES[locale]}`}
                onClick={() => setLangOpen((v) => !v)}
              >
                <Icon d={I.globe} />
                <span className="code">{locale.toUpperCase()}</span>
              </button>
              <ul id="langlist" className={`pop${langOpen ? ' open' : ''}`} role="list">
                {LOCALES.map((l) => (
                  <li key={l}>
                    <Link
                      href={`/${l}${rest ? '/' + rest : ''}`}
                      hrefLang={l}
                      lang={l}
                      aria-current={l === locale ? 'true' : undefined}
                      onClick={() => { pickLang(l); setLangOpen(false) }}
                      tabIndex={langOpen ? 0 : -1}
                    >
                      <span>{LANG_NAMES[l]}</span>
                      {l === locale && <Icon d={I.check} size={16} />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <button className="iconbtn" type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? t.toLight : t.toDark}>
              <Icon d={theme === 'dark' ? I.sun : I.moon} />
            </button>
            <button className="iconbtn" type="button" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? t.soundOn : t.soundOff}>
              <Icon d={sound ? I.on : I.off} />
            </button>
            <button
              className="iconbtn menubtn"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="sheet"
              aria-label={menuOpen ? t.close : t.menu}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <Icon d={menuOpen ? I.x : I.menu} />
            </button>
          </div>
        </div>
      </header>

      <div id="sheet" className={`sheet${menuOpen ? ' open' : ''}`} hidden={!menuOpen}>
        <nav aria-label={t.menu}>
          <Link href={`/${locale}`} aria-current={current === '' ? 'page' : undefined}>{t.nav.home}</Link>
          {links.map((l) => (
            <Link key={l.key} href={l.href} aria-current={current === l.key ? 'page' : undefined}>
              {l.label}
              <small>{t.desc[l.key]}</small>
            </Link>
          ))}
        </nav>
      </div>
    </>
  )
}
