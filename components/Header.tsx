'use client'

import { useEffect, useState } from 'react'
import { COPY, WORLDS, type Locale } from '@/lib/i18n'
import { music } from './music'

export default function Header({ locale }: { locale: Locale }) {
  const c = COPY[locale].ui
  const other: Locale = locale === 'en' ? 'fa' : 'en'
  const [on, setOn] = useState(false)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onWorld = (e: Event) => setActive((e as CustomEvent<number>).detail)
    const onClose = () => setOpen(false)
    window.addEventListener('world', onWorld)
    window.addEventListener('closemenu', onClose)
    // Calm music starts with the visitor's first tap or key, unless they turned it off before.
    let muted = false
    try { muted = localStorage.getItem('music') === 'off' } catch {}
    const first = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.('.music')) return
      if (!muted && !music.on) setOn(music.start())
      off()
    }
    const off = () => {
      window.removeEventListener('pointerdown', first)
      window.removeEventListener('keydown', first)
    }
    if (!muted) {
      window.addEventListener('pointerdown', first)
      window.addEventListener('keydown', first)
    }
    return () => {
      off()
      window.removeEventListener('world', onWorld)
      window.removeEventListener('closemenu', onClose)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggle = () => {
    if (music.on) {
      music.stop()
      setOn(false)
      try { localStorage.setItem('music', 'off') } catch {}
    } else {
      setOn(music.start())
      try { localStorage.setItem('music', 'on') } catch {}
    }
  }

  const links = WORLDS.slice(1).map((id, k) => ({ id, i: k + 1, label: c.nav[id as keyof typeof c.nav] }))

  return (
    <header className={`top${open ? ' open' : ''}`}>
      <a className="brand" href="#home" data-goto="0">
        <span className="mark" aria-hidden="true" />
        <span dir="ltr">Sina Dali</span>
      </a>
      <nav className="nav" id="site-nav" aria-label="Sections">
        <ul>
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} data-goto={l.i} aria-current={active === l.i ? 'true' : undefined}>{l.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="tools">
        <a className="tool" href={`/${other}`} hrefLang={other} lang={other} aria-label={c.otherName}
          onClick={() => { document.cookie = `locale=${other}; path=/; max-age=31536000; samesite=lax` }}>{c.other}</a>
        <button className={`tool music${on ? ' on' : ''}`} type="button" onClick={toggle} aria-pressed={on} aria-label={on ? c.musicOn : c.musicOff}>
          <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
        </button>
        <button className="tool menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" aria-label={open ? c.close : c.menu} onClick={() => setOpen(!open)}>
          <span className="burger" aria-hidden="true"><i /><i /></span>
        </button>
      </div>
    </header>
  )
}
