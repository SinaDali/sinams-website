'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, createDrawable, createTimeline, onScroll, scrambleText, splitText, stagger } from 'animejs'
import Lenis from 'lenis'
import { CHAPTER_IDS, COPY, type Locale } from '@/lib/i18n'
import { STATIONS } from './scene'

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const YEARS = ['2019', '2021', '2022', '2024', 'Now']

export default function Experience({ locale }: { locale: Locale }) {
  const c = COPY[locale].ui
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [active, setActive] = useState(0)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rtl = document.documentElement.dir === 'rtl'
    const mobile = window.innerWidth < 900
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.ch'))
    const cleanups: (() => void)[] = []
    // smooth, weighted scrolling
    const lenis = reduced ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, touchMultiplier: 1.4 })
    if (lenis) cleanups.push(() => lenis.destroy())
    let raf = 0
    let scene: Awaited<ReturnType<typeof import('./scene')['createScene']>> | null = null
    let intro = reduced ? 1 : 0
    let started = false

    // ---- loader: a chain link draws itself while the world loads ----
    const loaderPath = document.querySelector<SVGRectElement>('.loader-link')
    const pct = document.querySelector<HTMLElement>('.loader-pct')
    const progress = { v: 0 }
    const loadAnim = loaderPath
      ? animate(createDrawable(loaderPath), { draw: ['0 0', '0 0.85'], duration: 2600, ease: 'inOutSine' })
      : null
    const countAnim = animate(progress, {
      v: 86, duration: 2600, ease: 'outCubic',
      onUpdate: () => { if (pct) pct.textContent = String(Math.round(progress.v)).padStart(3, '0') },
    })

    const reveal = (root: HTMLElement, fast = false) => {
      if (root.dataset.shown) return
      root.dataset.shown = '1'
      const tl = createTimeline({ defaults: { ease: 'outExpo' } })
      root.querySelectorAll<HTMLElement>('[data-anim]').forEach((el, k) => {
        const kind = el.dataset.anim
        const at = fast ? 0 : k * 90
        if (reduced) { el.style.opacity = '1'; return }
        if (kind === 'chars' || kind === 'words') {
          const split = splitText(el, kind === 'chars' ? { chars: { wrap: 'clip' } } : { words: { wrap: 'clip' } })
          const parts = kind === 'chars' ? split.chars : split.words
          el.style.opacity = '1'
          tl.add(parts, { y: ['110%', '0%'], rotate: [kind === 'chars' ? 8 : 3, 0], duration: 1100, delay: stagger(kind === 'chars' ? 45 : 35) }, at)
        } else if (kind === 'scramble') {
          el.style.opacity = '1'
          tl.add(el, { textContent: scrambleText({ chars: 'blocks', duration: 900 }), duration: 900 }, at)
        } else if (kind === 'tag') {
          const link = el.querySelector('rect')
          tl.add(el, { opacity: [0, 1], x: [rtl ? 12 : -12, 0], duration: 700 }, at)
          if (link) tl.add(createDrawable(link), { draw: ['0 0', '0 1'], duration: 900, ease: 'inOutQuad' }, at)
        } else if (kind === 'count') {
          const raw = el.textContent || ''
          const n = parseInt(raw.replace(/[^\d۰-۹]/g, '').replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))), 10)
          const fa = /[۰-۹]/.test(raw)
          const fmt = (v: number) => {
            const s = Math.round(v).toLocaleString('en-US')
            const loc = fa ? s.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]).replace(/,/g, '٬') : s
            return raw.startsWith('+') ? '+' + loc : loc + '+'
          }
          const o = { v: 0 }
          el.style.opacity = '1'
          tl.add(o, { v: n, duration: 1600, ease: 'outQuart', onUpdate: () => { el.textContent = fmt(o.v) } }, at)
        } else if (kind === 'list') {
          const items = Array.from(el.children) as HTMLElement[]
          el.style.opacity = '1'
          tl.add(items, { opacity: [0, 1], y: [18, 0], duration: 900, delay: stagger(70) }, at + 120)
        } else {
          tl.add(el, { opacity: [0, 1], y: [14, 0], duration: 1000 }, at + 60)
        }
      })
    }

    // hide what will animate in (no-JS visitors see everything)
    if (!reduced) document.querySelectorAll<HTMLElement>('[data-anim]').forEach((el) => (el.style.opacity = '0'))

    // ---- scroll: chapters reveal as they enter ----
    sections.forEach((sec, i) => {
      if (i === 0) return
      const obs = onScroll({ target: sec, enter: 'bottom-=30% top', onEnter: () => reveal(sec) })
      cleanups.push(() => obs.revert())
    })

    // ---- scroll → station ----
    let station = 0, stationTarget = 0
    const measure = () => {
      const y = window.scrollY, vh = window.innerHeight
      let st = 0
      sections.forEach((sec, i) => {
        const top = sec.offsetTop, h = sec.offsetHeight
        const f = clamp((y - top) / Math.max(1, h - vh))
        if (y >= top - vh * 0.001) st = i + (i < STATIONS - 1 ? clamp((f - 0.5) / 0.5) : 0)
        // the words leave before the camera does
        const txt = sec.querySelector<HTMLElement>('.txt')
        if (txt) {
          const out = i < STATIONS - 1 ? clamp((f - 0.62) / 0.25) : 0
          const inn = i === 0 ? 1 : clamp((y - top + vh * 0.6) / (vh * 0.5))
          txt.style.setProperty('--vis', String(Math.min(inn, 1 - out)))
          txt.style.setProperty('--lift', `${out * -40}px`)
        }
      })
      stationTarget = st
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    cleanups.push(() => { window.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) })

    // ---- the chain nav and in-page jumps ----
    const goto = (i: number) => {
      const sec = sections[i]
      if (!sec) return
      const top = sec.offsetTop + (i === 0 ? 0 : window.innerHeight * 0.05)
      if (lenis) lenis.scrollTo(top, { duration: 1.8 })
      else window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
      const h = sec.querySelector<HTMLElement>('h1, h2')
      if (h) { h.setAttribute('tabindex', '-1'); setTimeout(() => h.focus({ preventScroll: true }), reduced ? 0 : 900) }
    }
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-goto]')
      if (!a) return
      e.preventDefault()
      goto(Number(a.dataset.goto))
    }
    document.addEventListener('click', onClick)
    cleanups.push(() => document.removeEventListener('click', onClick))

    // ---- the 3D world ----
    const start = () => {
      if (started) return
      started = true
      loadAnim?.pause()
      countAnim.pause()
      const tl = createTimeline({ defaults: { ease: 'inOutQuart' } })
      if (loaderPath) tl.add(createDrawable(loaderPath), { draw: '0 1', duration: 500 })
      tl.add(progress, { v: 100, duration: 500, onUpdate: () => { if (pct) pct.textContent = String(Math.round(progress.v)).padStart(3, '0') } }, 0)
      tl.add('.loader', { opacity: [1, 0], duration: 900, onComplete: () => setLoaded(true) }, 500)
      tl.add({ duration: 1 }, 700)
      tl.call(() => reveal(sections[0]), 800)
      if (!reduced) {
        const o = { v: 0 }
        tl.add(o, { v: 1, duration: 3200, ease: 'outCubic', onUpdate: () => { intro = o.v } }, 400)
      }
    }

    let t0 = performance.now()
    import('./scene').then(({ createScene }) => {
      const canvas = canvasRef.current
      if (!canvas) return
      try {
        scene = createScene({ canvas, rtl, mobile, reduced, years: YEARS, onReady: start })
      } catch {
        document.documentElement.classList.add('no3d')
        start()
        return
      }
      let last = performance.now()
      let shownActive = -1
      const tick = (now: number) => {
        raf = requestAnimationFrame(tick)
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        lenis?.raf(now)
        station += (stationTarget - station) * (reduced ? 1 : 1 - Math.exp(-dt * 2.6))
        const hex = scene!.render((now - t0) / 1000, dt, station, intro)
        document.documentElement.style.setProperty('--accent', '#' + hex)
        const act = Math.round(station)
        if (act !== shownActive) { shownActive = act; setActive(act) }
      }
      raf = requestAnimationFrame(tick)
      const onResize = () => scene?.resize()
      window.addEventListener('resize', onResize)
      cleanups.push(() => window.removeEventListener('resize', onResize))
    })
    const fallback = setTimeout(start, 9000)

    return () => {
      clearTimeout(fallback)
      cancelAnimationFrame(raf)
      cleanups.forEach((f) => f())
      scene?.dispose()
      t0 = 0
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="stage" aria-hidden="true" />
      <div className={`loader${loaded ? ' gone' : ''}`} aria-hidden={loaded} role="status" aria-label={c.loading}>
        <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><rect className="loader-link" x="6" y="6" width="84" height="84" rx="6" /></svg>
        <p><span className="loader-pct">000</span><span>{c.loading}</span></p>
      </div>
      <nav className="chainnav" aria-label="Chapters">
        <ol>
          {CHAPTER_IDS.map((id, i) => (
            <li key={id}>
              <a href={`#${id}`} data-goto={i} aria-current={active === i ? 'step' : undefined} className={i < active ? 'past' : undefined}>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="2" y="2" width="12" height="12" rx="2" />
                </svg>
                <span className="lbl">{c.nav[id]}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
