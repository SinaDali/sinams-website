'use client'

import { useEffect, useRef, useState } from 'react'
import { COPY, type Locale } from '@/lib/i18n'
import { COLLECTION } from '@/lib/gallery'

const n = COLLECTION.length
const wrap = (v: number) => ((v % n) + n) % n

/** Controls for the 3D gallery. The scene listens to `gallery` and answers taps with `gallery-pick`. */
export default function Gallery({ locale }: { locale: Locale }) {
  const c = COPY[locale].collection
  const [cur, setCur] = useState(0) // keeps counting past the ends, so the wall always turns the short way
  const [open, setOpen] = useState(false)
  const live = useRef({ cur, open })
  live.current = { cur, open }

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('gallery', { detail: { cur, open } }))
    document.getElementById('collection')?.classList.toggle('viewing', open)
  }, [cur, open])

  useEffect(() => {
    const section = document.getElementById('collection')!
    const send = () => window.dispatchEvent(new CustomEvent('gallery', { detail: live.current }))
    const onPick = (e: Event) => {
      const i = (e as CustomEvent<number>).detail
      const now = live.current
      if (now.open) return setOpen(false)
      if (i < 0) return
      let step = wrap(i - now.cur)
      if (step > n / 2) step -= n
      if (step === 0) setOpen(true)
      else setCur(now.cur + step)
    }
    const onWorld = (e: Event) => { if ((e as CustomEvent<number>).detail !== 5) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }

    let x0 = 0, y0 = 0, id = -1
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      const dx = e.clientX - x0, dy = e.clientY - y0
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) setCur((v) => v + (dx < 0 ? 1 : -1))
      else if (Math.hypot(dx, dy) < 8) window.dispatchEvent(new CustomEvent('gallery-tap', { detail: { x: e.clientX, y: e.clientY } }))
    }
    const cancel = () => { id = -1 }
    window.addEventListener('gallery-pick', onPick)
    window.addEventListener('gallery-ready', send)
    window.addEventListener('world', onWorld)
    window.addEventListener('keydown', onKey)
    section.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    return () => {
      window.removeEventListener('gallery-pick', onPick)
      window.removeEventListener('gallery-ready', send)
      window.removeEventListener('world', onWorld)
      window.removeEventListener('keydown', onKey)
      section.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
    }
  }, [])

  const i = wrap(cur)
  const num = (v: number) => v.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US')
  const name = COLLECTION[i].src ? COLLECTION[i].name : c.empty

  // The wall itself does not mirror in Persian, so the buttons keep their physical left and right.
  return (
    <div className="gallery-bar" dir="ltr">
      <button className="round" type="button" onClick={() => setCur(cur - 1)} aria-label={c.prev}>
        <svg className="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
      </button>
      <button className="plate" type="button" onClick={() => setOpen(!open)} aria-expanded={open} dir={locale === 'fa' ? 'rtl' : 'ltr'}>
        <span className="plate-name" aria-live="polite">{name} <i>{num(i + 1)} / {num(n)}</i></span>
        <span className="plate-act">{open ? c.close : c.view}</span>
      </button>
      <button className="round" type="button" onClick={() => setCur(cur + 1)} aria-label={c.next}>
        <svg className="icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </button>
    </div>
  )
}
