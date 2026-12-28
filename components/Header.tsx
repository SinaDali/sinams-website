'use client'

import { useEffect, useState } from 'react'
import { COPY, type Locale } from '@/lib/i18n'
import { music } from './music'

export default function Header({ locale }: { locale: Locale }) {
  const c = COPY[locale].ui
  const other: Locale = locale === 'en' ? 'fa' : 'en'
  const [on, setOn] = useState(false)

  useEffect(() => {
    // Calm music starts with the visitor's first tap, key or scroll, unless they turned it off before.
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
    return off
  }, [])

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

  return (
    <header className="top">
      <a className="brand" href={`/${locale}#start`} data-goto="0">
        <span className="mark" aria-hidden="true"><i /><i /><i /></span>
        <span dir="ltr">Sina Dali</span>
      </a>
      <div className="tools">
        <a className="tool" href={`/${other}`} hrefLang={other} lang={other} aria-label={c.otherName}
          onClick={() => { document.cookie = `locale=${other}; path=/; max-age=31536000; samesite=lax` }}>{c.other}</a>
        <button className={`tool music${on ? ' on' : ''}`} type="button" onClick={toggle} aria-pressed={on} aria-label={on ? c.musicOn : c.musicOff}>
          <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
        </button>
        <a className="tool solid" href={`/${locale}#contact`} data-goto="7">{c.contact}</a>
      </div>
    </header>
  )
}
