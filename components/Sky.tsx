'use client'

import { useEffect, useRef, useState } from 'react'
import { createTimeline, onScroll, splitText, stagger } from 'animejs'
import Lenis from 'lenis'
import { ALLIES, COPY, type Locale } from '@/lib/i18n'
import { COLLECTION, STRAYKIN } from '@/lib/gallery'

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = (t: number) => t * t * (3 - 2 * t)

const JOBS = {
  en: ['Sales', 'Clothing retail', 'Real estate', 'Support', 'Tour guide'],
  fa: ['فروش', 'پوشاک', 'املاک', 'پشتیبانی', 'تورلیدری'],
}

export default function Sky({ locale, sides }: { locale: Locale; sides: number[] }) {
  const c = COPY[locale]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rtl = document.documentElement.dir === 'rtl'
    const mobile = window.innerWidth <= 900
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section.w'))
    const cleanups: (() => void)[] = []
    const lenis = reduced ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.3 })
    if (lenis) cleanups.push(() => lenis.destroy())

    // ---- cards animate in when their world arrives ----
    const reveal = (root: HTMLElement) => {
      if (root.dataset.shown) return
      root.dataset.shown = '1'
      if (reduced) return
      const tl = createTimeline({ defaults: { ease: 'outExpo' } })
      const card = root.querySelector('.card')
      if (card) tl.add(card, { opacity: [0, 1], y: [40, 0], scale: [0.97, 1], duration: 900 }, 0)
      root.querySelectorAll<HTMLElement>('[data-anim]').forEach((el, k) => {
        const kind = el.dataset.anim
        const at = 120 + k * 80
        if (kind === 'chars' || kind === 'words') {
          const split = splitText(el, kind === 'chars' ? { chars: { wrap: 'clip' } } : { words: { wrap: 'clip' } })
          el.style.opacity = '1'
          tl.add(kind === 'chars' ? split.chars : split.words, { y: ['105%', '0%'], duration: 900, delay: stagger(kind === 'chars' ? 40 : 30) }, at)
        } else if (kind === 'list') {
          el.style.opacity = '1'
          tl.add(Array.from(el.children), { opacity: [0, 1], y: [14, 0], duration: 700, delay: stagger(60) }, at)
        } else {
          tl.add(el, { opacity: [0, 1], y: [12, 0], duration: 800 }, at)
        }
      })
    }
    if (!reduced) {
      document.querySelectorAll<HTMLElement>('section.w .card, section.w [data-anim]').forEach((el) => (el.style.opacity = '0'))
      sections.forEach((sec, i) => {
        if (i === 0) return
        const obs = onScroll({ target: sec, enter: 'bottom-=25% top', onEnter: () => reveal(sec) })
        cleanups.push(() => obs.revert())
      })
    }

    // ---- scroll position → which world we are in ----
    // Between two sections there is a fly-through zone of 0.6 screens.
    let target = 0
    const measure = () => {
      const vh = window.innerHeight
      const mid = window.scrollY + vh / 2
      let s = 0
      for (let i = 0; i < sections.length; i++) {
        const sec = sections[i]
        if (mid >= sec.offsetTop) s = i
        const next = sections[i + 1]
        if (next) {
          const t = (mid - (next.offsetTop - vh * 0.3)) / (vh * 0.6)
          if (t > 0 && t < 1) { s = i + clamp(t); break }
        }
      }
      target = s
      window.dispatchEvent(new CustomEvent('world', { detail: Math.round(s) }))
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    cleanups.push(() => { window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) })

    // ---- menu links and buttons ----
    const goto = (i: number) => {
      const sec = sections[i]
      if (!sec) return
      const top = i === 0 ? 0 : sec.offsetTop + (sec.offsetHeight - window.innerHeight) / 2
      if (lenis) lenis.scrollTo(Math.max(sec.offsetTop, top), { duration: Math.min(2.6, 1.2 + Math.abs(i - target) * 0.25) })
      else window.scrollTo({ top: sec.offsetTop, behavior: 'auto' })
      const h = sec.querySelector<HTMLElement>('h1, h2')
      if (h) { h.setAttribute('tabindex', '-1'); setTimeout(() => h.focus({ preventScroll: true }), reduced ? 0 : 1200) }
    }
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-goto]')
      if (!a) return
      e.preventDefault()
      window.dispatchEvent(new Event('closemenu'))
      goto(Number(a.dataset.goto))
    }
    document.addEventListener('click', onClick)
    cleanups.push(() => document.removeEventListener('click', onClick))
    if (location.hash) {
      const i = sections.findIndex((s) => '#' + s.id === location.hash)
      if (i > 0) setTimeout(() => goto(i), 300)
    }

    // ---- the 3D sky ----
    let raf = 0
    let sky: ReturnType<typeof import('./scene/sky')['createSky']> | null = null
    let disposed = false
    const font = locale === 'fa' ? 'Vazirmatn' : 'Tektur'
    const finish = () => {
      setLoaded(true)
      reveal(sections[0])
    }
    const fallback = setTimeout(finish, 7000)
    const fontsReady = Promise.race([
      Promise.all([document.fonts.load(`700 48px Tektur`), document.fonts.load(`700 48px Vazirmatn`)]),
      new Promise((r) => setTimeout(r, 2500)),
    ])
    fontsReady.then(() => import('./scene/sky')).then(({ createSky }) => {
      if (disposed || !canvasRef.current) return
      try {
        sky = createSky({
          canvas: canvasRef.current,
          mobile,
          reduced,
          sides: rtl ? sides.map((x) => 1 - x) : sides,
          fontFamily: font,
          journey: c.journey.steps.map((s) => s.when),
          jobs: JOBS[locale],
          allies: ALLIES.map((a) => a.name),
          collection: COLLECTION,
          straykin: STRAYKIN,
          onReady: () => { clearTimeout(fallback); document.documentElement.classList.add('webgl'); finish() },
        })
      } catch {
        clearTimeout(fallback)
        finish()
        document.documentElement.classList.add('no-webgl')
        return
      }
      window.dispatchEvent(new Event('gallery-ready'))
      let s = target
      let last = performance.now()
      const t0 = last
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame)
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
        last = now
        lenis?.raf(now)
        s += (target - s) * (reduced ? 1 : 1 - Math.exp(-dt * 4.2))
        if (Math.abs(target - s) < 0.0005) s = target
        const { veil, tint } = sky!.render((now - t0) / 1000, dt, s)
        if (veilRef.current) {
          veilRef.current.style.opacity = String(veil)
          veilRef.current.style.backgroundColor = tint
        }
      }
      raf = requestAnimationFrame(frame)
    })
    if (lenis && !raf) {
      // keep smooth scrolling alive even before the sky is ready
      const tick = (now: number) => { if (!sky) { lenis.raf(now); requestAnimationFrame(tick) } }
      requestAnimationFrame(tick)
    }

    const onResize = () => sky?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      disposed = true
      document.documentElement.classList.remove('webgl')
      clearTimeout(fallback)
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      cleanups.forEach((f) => f())
      sky?.dispose()
    }
  }, [locale, sides, c])

  return (
    <>
      <div className="stage" aria-hidden="true">
        <canvas ref={canvasRef} />
        <div className="veil" ref={veilRef} />
      </div>
      <div className={`loader${loaded ? ' done' : ''}`} aria-hidden={loaded} role="status">
        <div className="loader-in">
          <span className="mark big" aria-hidden="true" />
          <p>{c.ui.loading}</p>
        </div>
      </div>
    </>
  )
}
