'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

type Theme = 'dark' | 'light'

const THEMES = {
  dark: { bg: 0x14110f, body: 0x2c2622, trim: 0x1c1815, key: 0xffd9a8, rim: 0x6fb3a8 },
  light: { bg: 0xf3ece0, body: 0xd9cdb8, trim: 0xb9ab93, key: 0xfff1dc, rim: 0x6fb3a8 },
}

// The screen: amber phosphor text drawn to a canvas, then curved, scanned and flickered in a shader.
const screenVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`
const screenFrag = `
uniform sampler2D map; uniform float time; varying vec2 vUv;
void main(){
  vec2 c = vUv - .5; float d = dot(c,c);
  vec2 uv = .5 + c * (1. + .1 * d);
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { gl_FragColor = vec4(0.,0.,0.,1.); return; }
  vec3 col = texture2D(map, uv).rgb;
  vec3 bleed = texture2D(map, uv + vec2(.0025, 0.)).rgb;
  col = max(col, bleed * .55);
  col *= .8 + .2 * sin(uv.y * 900.);
  col *= .97 + .03 * sin(time * 9.);
  float roll = smoothstep(.0, .06, abs(fract(uv.y - time * .06) - .5));
  col += vec3(.02,.012,.004) * (1. - roll);
  col += vec3(.035,.022,.01) * (1. - smoothstep(.0,.5,length(c)));
  col *= smoothstep(.62, .28, length(c * vec2(1.,1.12)));
  gl_FragColor = vec4(col, 1.);
}`

// Ordered 4x4 Bayer dithering on the final image: the retro, slightly printed look.
const DitherShader = {
  uniforms: { tDiffuse: { value: null }, levels: { value: 24.0 }, px: { value: 2.0 }, bg: { value: new THREE.Color() } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `
uniform sampler2D tDiffuse; uniform float levels; uniform float px; uniform vec3 bg; varying vec2 vUv;
float bayer(vec2 p){ int x = int(mod(p.x,4.)); int y = int(mod(p.y,4.)); int i = x + y*4;
  float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.;
  for(int k=0;k<16;k++){ if(k==i) return m[k]/16.; } return 0.; }
void main(){
  vec4 c = texture2D(tDiffuse, vUv);
  float t = bayer(floor(gl_FragCoord.xy / px)) - .5;
  vec3 q = floor(c.rgb * levels + t + .5) / levels;
  float m = step(.012, distance(c.rgb, bg));
  gl_FragColor = vec4(mix(bg, q, m), 1.);
}`,
}

type Props = { headline: string; label: string }

export default function CRT({ headline, label }: Props) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const canvas = document.createElement('canvas')
    let gl: WebGLRenderingContext | null = null
    try { gl = canvas.getContext('webgl2') as WebGLRenderingContext | null } catch {}
    if (!gl) { el.classList.add('no3d'); return }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let theme: Theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'

    const renderer = new THREE.WebGLRenderer({ canvas, context: gl as WebGL2RenderingContext, antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.toneMapping = THREE.NoToneMapping
    canvas.setAttribute('aria-hidden', 'true')
    el.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 0.2, 11)

    // --- the monitor ---
    const rig = new THREE.Group()
    const mon = new THREE.Group()
    rig.add(mon)
    scene.add(rig)

    const body = new THREE.MeshStandardMaterial({ color: THEMES[theme].body, roughness: 0.62, metalness: 0.05 })
    const trim = new THREE.MeshStandardMaterial({ color: THEMES[theme].trim, roughness: 0.75 })
    const dark = new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: 0.4 })

    const front = new THREE.Mesh(new RoundedBoxGeometry(3.4, 2.9, 0.9, 6, 0.22), body)
    mon.add(front)

    // tapered back of the tube: a 4-sided frustum
    const back = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.95, 1.7, 4, 1), body)
    back.rotation.set(Math.PI / 2, Math.PI / 4, 0)
    back.scale.set(1.05, 1, 0.82)
    back.position.set(0, 0.08, -1.2)
    mon.add(back)
    const backCap = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.25, 0.3, 4, 0.1), body)
    backCap.position.set(0, 0.08, -2.05)
    mon.add(backCap)

    // vents on top of the back
    for (let i = 0; i < 6; i++) {
      const v = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.05), dark)
      v.position.set(0, 1.0 - i * 0.012, -0.95 - i * 0.16)
      v.rotation.x = -0.32
      mon.add(v)
    }

    // bezel recess
    const bezel = new THREE.Mesh(new RoundedBoxGeometry(2.75, 2.15, 0.12, 4, 0.12), trim)
    bezel.position.set(0, 0.25, 0.42)
    mon.add(bezel)

    // the screen, slightly bulged
    const tex = document.createElement('canvas')
    tex.width = 1024
    tex.height = 768
    const ctx = tex.getContext('2d')!
    const map = new THREE.CanvasTexture(tex)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    const sg = new THREE.PlaneGeometry(2.5, 1.9, 32, 24)
    const pos = sg.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / 1.25, y = pos.getY(i) / 0.95
      pos.setZ(i, 0.09 * (1 - x * x) * (1 - y * y))
    }
    sg.computeVertexNormals()
    const screenMat = new THREE.ShaderMaterial({ uniforms: { map: { value: map }, time: { value: 0 } }, vertexShader: screenVert, fragmentShader: screenFrag, toneMapped: false })
    const screen = new THREE.Mesh(sg, screenMat)
    screen.position.set(0, 0.25, 0.49)
    mon.add(screen)

    // glass reflection over the screen
    const glass = new THREE.Mesh(sg.clone(), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.06, roughness: 0.05, clearcoat: 1 }))
    glass.position.copy(screen.position).add(new THREE.Vector3(0, 0, 0.01))
    mon.add(glass)

    // chin: label groove, power LED, two knobs
    const groove = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.035, 0.02), dark)
    groove.position.set(-0.55, -1.05, 0.46)
    mon.add(groove)
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffa64d, toneMapped: false }))
    led.position.set(0.55, -1.05, 0.46)
    mon.add(led)
    ;[0.9, 1.2].forEach((x) => {
      const k = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 24), dark)
      k.rotation.x = Math.PI / 2
      k.position.set(x, -1.05, 0.46)
      mon.add(k)
    })

    // stand
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.28, 32), trim)
    neck.position.set(0, -1.58, -0.3)
    mon.add(neck)
    const foot = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.16, 1.7, 4, 0.07), body)
    foot.position.set(0, -1.78, -0.3)
    mon.add(foot)

    // soft contact shadow
    const sh = document.createElement('canvas')
    sh.width = sh.height = 128
    const sx = sh.getContext('2d')!
    const gr = sx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gr.addColorStop(0, 'rgba(0,0,0,.55)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    sx.fillStyle = gr
    sx.fillRect(0, 0, 128, 128)
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }))
    shadow.rotation.x = -Math.PI / 2
    shadow.position.set(0, -1.87, -0.3)
    rig.add(shadow)

    mon.rotation.set(0.04, -0.42, 0)

    // --- light ---
    const hemi = new THREE.HemisphereLight(0xfff2e0, 0x2a1c12, 0.55)
    const key = new THREE.DirectionalLight(THEMES[theme].key, 2.2)
    key.position.set(-4, 5, 6)
    const rim = new THREE.DirectionalLight(THEMES[theme].rim, 1.6)
    rim.position.set(5, 2, -5)
    const glow = new THREE.PointLight(0xffa64d, 3, 6, 1.6)
    glow.position.set(0, 0.25, 1.4)
    scene.add(hemi, key, rim, glow)

    // --- post ---
    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.6, 0.55)
    composer.addPass(bloom)
    composer.addPass(new OutputPass())
    const dither = new ShaderPass(DitherShader)
    composer.addPass(dither)

    const applyTheme = (th: Theme) => {
      theme = th
      const c = THEMES[th]
      scene.background = new THREE.Color(c.bg)
      ;(dither.uniforms.bg.value as THREE.Color).setHex(c.bg).convertLinearToSRGB()
      body.color.setHex(c.body)
      trim.color.setHex(c.trim)
      key.color.setHex(c.key)
      hemi.intensity = th === 'light' ? 0.7 : 0.5
      key.intensity = th === 'light' ? 1.6 : 2.0
      ;(shadow.material as THREE.MeshBasicMaterial).opacity = th === 'light' ? 0.5 : 0.9
      bloom.strength = th === 'light' ? 0.2 : 0.45
      bloom.threshold = th === 'light' ? 0.98 : 0.55
    }
    applyTheme(theme)
    const onTheme = (e: Event) => applyTheme((e as CustomEvent).detail === 'light' ? 'light' : 'dark')
    window.addEventListener('themechange', onTheme)

    // --- what the screen says ---
    const lines = [
      { text: 'SINA DALI', big: true },
      { text: '> web3 builder since 2019' },
      { text: '> collab + creator lead @ ZAXweb3' },
      { text: `> latest: ${headline}` },
    ]
    const total = lines.reduce((n, l) => n + l.text.length, 0)
    let typed = reduced ? total : 0
    let cursorOn = true
    const amber = '#ffb35c'
    const draw = () => {
      ctx.fillStyle = '#0d0905'
      ctx.fillRect(0, 0, 1024, 768)
      ctx.textBaseline = 'top'
      ctx.shadowColor = 'rgba(255,170,80,.75)'
      ctx.shadowBlur = 14
      let left = typed
      let y = 110
      let cx = 90, cy = y, ch = 52
      for (const l of lines) {
        const shown = l.text.slice(0, Math.max(0, left))
        left -= l.text.length
        ctx.fillStyle = l.big ? '#ffd08a' : amber
        ctx.font = l.big ? '190px VT323, monospace' : '68px VT323, monospace'
        const maxW = 860
        let s = shown
        while (ctx.measureText(s).width > maxW && s.length > 4) s = s.slice(0, -2)
        if (s !== shown) s = s.slice(0, -1) + '…'
        ctx.fillText(s, 90, y)
        if (shown.length || left <= 0) {
          cx = 90 + ctx.measureText(s).width + 8
          cy = y
          ch = l.big ? 158 : 62
        }
        y += l.big ? 220 : 84
        if (left < 0) break
      }
      if (cursorOn) {
        ctx.fillStyle = amber
        ctx.fillRect(cx, cy + 6, l2(ch), ch)
      }
      ctx.shadowBlur = 0
      map.needsUpdate = true
    }
    const l2 = (h: number) => Math.round(h * 0.5)

    let typeTimer: ReturnType<typeof setTimeout> | null = null
    const typeNext = () => {
      if (typed < total) {
        typed++
        draw()
        typeTimer = setTimeout(typeNext, typed < 9 ? 110 : 38 + Math.random() * 40)
      }
    }
    const blink = setInterval(() => { cursorOn = !cursorOn; draw() }, 530)
    ;(document.fonts ? document.fonts.load('56px VT323') : Promise.resolve()).finally(() => {
      draw()
      if (!reduced) typeTimer = setTimeout(typeNext, 900)
    })

    // --- size, pointer, scroll ---
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      composer.setSize(w, h)
      camera.aspect = w / h
      camera.position.z = w / h < 0.9 ? 11.5 : 9.4
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()

    const pointer = { x: 0, y: 0 }
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 })
    io.observe(el)

    let raf = 0
    let last = performance.now()
    let tt = 0
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!visible || document.hidden) return
      tt += dt
      screenMat.uniforms.time.value = tt
      const scroll = Math.min(1, window.scrollY / (window.innerHeight * 0.9))
      const ty = -0.42 * rtl + pointer.x * 0.22 + scroll * 0.5 * rtl
      const tx = 0.04 + pointer.y * 0.1 - scroll * 0.12
      const k = reduced ? 1 : 1 - Math.exp(-dt * 3)
      mon.rotation.y += (ty - mon.rotation.y) * k
      mon.rotation.x += (tx - mon.rotation.x) * k
      rig.position.y = reduced ? 0 : Math.sin(tt * 0.8) * 0.06
      led.visible = Math.sin(tt * 1.4) > -0.6
      composer.render()
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      clearInterval(blink)
      if (typeTimer) clearTimeout(typeTimer)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('themechange', onTheme)
      composer.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [headline])

  return <div ref={host} className="crt" role="img" aria-label={label} />
}
