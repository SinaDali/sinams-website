// The 3D sky: one scene per section, cloud banks in between that work as portals.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import type { Piece } from '@/lib/gallery'
import { bakeClouds } from './clouds'
import type { Grip } from './grip'
import { createStudio, type Frame, type Scene } from './studio'
import { createHome } from './home'
import { createAbout } from './about'
import { createJourney } from './journey'
import { createZax } from './zax'
import { createWork } from './work'
import { createCollection } from './collection'
import { createServices } from './services'
import { createContact } from './contact'

export const WORLD_COUNT = 8
// Home and collection are composed around the centre of the screen; the others sit beside a text card.
const HOME = 0, GALLERY = 5
const centred = (i: number) => i === HOME || i === GALLERY

// sky top, sky bottom (also the fog), accent
const SKIES: [string, string, string][] = [
  ['#3f97ff', '#ffdccb', '#ff8fab'], // home: clear dawn
  ['#4fa8ff', '#dff1ff', '#4ea8ff'], // about: clear morning
  ['#9d8cff', '#ffe1f0', '#9b7bff'], // journey: lavender
  ['#39c6c0', '#e3fff6', '#2ec4b6'], // zax: mint
  ['#ffae5c', '#fff0d2', '#ffb347'], // work: golden afternoon
  ['#8fa8ff', '#ffe4ee', '#ff6fb5'], // collection: blossom
  ['#55c8ff', '#effbff', '#3ec7ff'], // services: high sky
  ['#ff8a65', '#ffe2bd', '#ff7a59'], // contact: sunset
]

type Opts = {
  canvas: HTMLCanvasElement
  mobile: boolean
  reduced: boolean
  intro: boolean // open with the name coming together inside a cloud
  lite: boolean // the graphics context was lost before: go easy on memory
  sides: number[] // per world: 0 = card on the left, 1 = card on the right
  fontFamily: string
  journey: string[]
  jobs: string[]
  allies: string[]
  collection: Piece[]
  straykin: Piece
  onReady: () => void
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
function rng(seed: number) {
  let s = seed >>> 0
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function createSky(o: Opts) {
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, stencil: true, powerPreference: 'high-performance' })
  let pr = Math.min(window.devicePixelRatio, o.lite ? 1 : o.mobile ? 1.5 : 1.75)
  renderer.setPixelRatio(pr)
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.toneMapping = THREE.NoToneMapping

  const scene = new THREE.Scene()
  const fogColor = new THREE.Color(SKIES[0][1])
  scene.fog = new THREE.Fog(fogColor, 45, 190)
  const camera = new THREE.PerspectiveCamera(o.mobile ? 50 : 38, window.innerWidth / window.innerHeight, 0.1, 900)

  const trash: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => { trash.push(x); return x }
  // ---------- light ----------
  const hemi = new THREE.HemisphereLight(0xcfe8ff, 0xc9a98a, 1.5)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.1)
  scene.add(sun, sun.target)

  // ---------- sky dome ----------
  const skyMat = keep(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(SKIES[0][0]) }, bottom: { value: new THREE.Color(SKIES[0][1]) }, sunDir: { value: new THREE.Vector3(0.4, 0.35, -0.85).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform vec3 sunDir; varying vec3 vD;
      void main(){
        float h = clamp(vD.y * .5 + .5, 0., 1.);
        vec3 c = mix(bottom, top, smoothstep(.38, .72, h));
        float s = max(dot(normalize(vD), sunDir), 0.);
        c += vec3(1., .95, .85) * (pow(s, 600.) * .9 + pow(s, 12.) * .18);
        // colours are picked as they look on screen; hand them on as linear light
        gl_FragColor = vec4(pow(max(c, 0.), vec3(2.2)), 1.);
        #include <colorspace_fragment>
      }`,
  }))
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(600, 32, 16)), skyMat)
  scene.add(sky)

  // ---------- clouds ----------
  const cloudMats = bakeClouds(renderer, o.mobile ? 3 : 4, o.mobile ? 384 : 640).map((rt) => {
    keep(rt)
    return keep(new THREE.SpriteMaterial({ map: rt.texture, transparent: true, depthWrite: false, fog: true }))
  })
  let cloudCount = 0
  const cloud = (x: number, y: number, z: number, s: number) => {
    const sp = new THREE.Sprite(cloudMats[cloudCount++ % cloudMats.length])
    sp.position.set(x, y, z)
    sp.scale.set(s, s * 0.62, 1)
    return sp
  }

  // ---------- the worlds ----------
  const P = (i: number) => new THREE.Vector3(0, i * 26, -i * 120)
  const worlds: THREE.Group[] = []
  const addWorld = (i: number, child: THREE.Group, sea: number) => {
    const g = new THREE.Group()
    g.position.copy(P(i))
    g.add(child)
    const rand = rng(100 + i)
    for (let k = 0; k < 12; k++) {
      const a = rand() * 6.28, d = 12 + rand() * 22
      const z = Math.sin(a) * d - 14
      if (z > 2) continue
      g.add(cloud(Math.cos(a) * d * 1.3, -7 - rand() * 8 + (k % 3 === 0 && z < -16 ? 10 : 0), z, 9 + rand() * 10))
    }
    // a sea of clouds below, reaching to the horizon
    const N = o.mobile ? 22 : 40
    for (let k = 0; k < N; k++) {
      const z = -8 - (k / N) * 95
      const s = 20 + rand() * 22 - z * 0.16
      g.add(cloud((rand() - 0.5) * (50 - z * 1.5), sea - s * 0.1 + rand() * 3 + z * 0.03, z, s))
    }
    worlds.push(g)
    scene.add(g)
  }

  const studio = createStudio(renderer, keep, o.mobile, o.fontFamily)
  const ownArt = [...o.collection, o.straykin].filter((p) => p.src)
  const home = createHome(studio, keep, { mobile: o.mobile, reduced: o.reduced, intro: o.intro, art: ownArt, clouds: cloudMats.map((m) => m.map!) })
  const gallery = createCollection(studio, keep, { mobile: o.mobile, reduced: o.reduced, pieces: o.collection })
  const beside: Record<number, Scene> = {
    1: createAbout(studio, keep, o.jobs),
    2: createJourney(studio, keep, o.journey),
    3: createZax(studio, keep, o.mobile),
    4: createWork(studio, keep, { mobile: o.mobile, straykin: o.straykin }),
    6: createServices(studio, keep, { mobile: o.mobile, names: o.allies }),
    7: createContact(studio, keep, o.mobile),
  }
  for (const i in beside) beside[i].grips?.forEach((g) => { g.calm = o.reduced })
  for (let i = 0; i < WORLD_COUNT; i++) {
    if (i === HOME) addWorld(i, home.group, -13)
    else if (i === GALLERY) addWorld(i, gallery.group, -9)
    else addWorld(i, beside[i].group, -10)
  }
  const onGallery = (e: Event) => Object.assign(gallery.state, (e as CustomEvent<typeof gallery.state>).detail)
  window.addEventListener('gallery', onGallery)

  // ---------- where the camera stands in every world ----------
  const VIEW: { d: number; h: number; look: number }[] = []
  const fit = () => {
    const aspect = window.innerWidth / window.innerHeight
    const tan = Math.tan((camera.fov * Math.PI) / 360)
    VIEW[HOME] = home.layout(aspect, tan)
    VIEW[GALLERY] = gallery.layout(aspect, tan)
    // Beside a card a scene gets about half the width; above it, on narrow screens, a third of the height.
    const wide = window.innerWidth > 900
    const span = wide ? 2 * tan : (2 * tan) / 1.5 // world units per screen height, one unit away
    for (const i in beside) {
      const { size: [rx, ry], tilt } = beside[i]
      const d = Math.max(rx / ((wide ? 0.25 : 0.46) * aspect * span), ry / ((wide ? 0.4 : 0.172) * span))
      const look = d * span * (wide ? 0.03 : 0.022) // make room for the menu bar
      VIEW[i] = { d, h: look + d * tilt, look }
    }
  }
  fit()
  const camAt = (i: number) => P(i).add(new THREE.Vector3(0, VIEW[i].h, VIEW[i].d))

  // cloud banks between worlds: the camera flies through them
  const banks: THREE.Group[] = []
  for (let i = 0; i < WORLD_COUNT - 1; i++) {
    const b = new THREE.Group()
    const mid = camAt(i).lerp(camAt(i + 1), 0.5).add(new THREE.Vector3(0, 7, 0))
    b.position.copy(mid)
    const rand = rng(300 + i)
    const N = o.mobile ? 18 : 26
    for (let k = 0; k < N; k++) {
      b.add(cloud((rand() - 0.5) * 34, (rand() - 0.5) * 10, (rand() - 0.5) * 30, 10 + rand() * 14))
    }
    banks.push(b)
    scene.add(b)
  }

  // ---------- camera ----------
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3()
  const lookAt = (i: number) => P(i).add(tmp.set(0, VIEW[i].look, 0))
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  const ndc = new THREE.Vector2(9, 9)
  const caster = new THREE.Raycaster()
  let world = 0
  const FRONT = new THREE.Vector3(0, 0, 1), plane = new THREE.Plane(), hit = new THREE.Vector3(), spot = new THREE.Vector3()
  const frame: Frame = { t: 0, dt: 0, a: 0, mx: 0, my: 0, at: null }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') ndc.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)
    mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  // ---------- turning things by hand ----------
  const root = document.documentElement
  let held: Grip | null = null, hand = -1, hx = 0, hy = 0
  const gripAt = (x: number, y: number) => {
    const i = Math.round(world), grips = beside[i]?.grips
    if (!grips || Math.abs(world - i) > 0.2) return null
    caster.setFromCamera(spot2.set((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2), camera)
    const first = caster.intersectObjects(grips.map((g) => g.hit), false)[0]
    return first ? grips.find((g) => g.hit === first.object)! : null
  }
  const spot2 = new THREE.Vector2()
  const over = { x: 0, y: 0, free: false } // the mouse, and whether it is over the scene and not over a card
  const onHover = (e: PointerEvent) => {
    if (e.pointerId === hand && held) {
      const k = 5.5 / Math.min(window.innerWidth, window.innerHeight)
      held.pull((e.clientX - hx) * k, (e.clientY - hy) * k)
      hx = e.clientX; hy = e.clientY
      return
    }
    over.x = e.clientX; over.y = e.clientY
    over.free = e.pointerType !== 'touch' && onScene(e)
  }
  const onScene = (e: PointerEvent) => e.target instanceof Element && !e.target.closest('a, button, .card, .top')
  const onDown = (e: PointerEvent) => {
    if (held || e.button !== 0 || !onScene(e)) return
    held = gripAt(e.clientX, e.clientY)
    if (!held) return
    held.held = true
    hand = e.pointerId; hx = e.clientX; hy = e.clientY
    root.classList.add('holding', 'has-held')
  }
  const letGo = (e?: Event) => {
    if (!held || (e instanceof PointerEvent && e.pointerId !== hand)) return
    held.held = false
    held = null
    root.classList.remove('holding')
  }
  window.addEventListener('pointermove', onHover, { passive: true })
  window.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', letGo)
  window.addEventListener('pointercancel', letGo)
  window.addEventListener('blur', letGo)
  // a tap on the gallery: tell React which piece was hit
  const pick = (v: THREE.Vector2) => {
    if (Math.abs(world - GALLERY) > 0.25) return -1
    caster.setFromCamera(v, camera)
    const hit = caster.intersectObjects(gallery.pics, false)[0]
    return hit ? (hit.object.userData.piece as number) : -1
  }
  const onTap = (e: Event) => {
    const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail
    window.dispatchEvent(new CustomEvent('gallery-pick', { detail: pick(new THREE.Vector2((x / window.innerWidth) * 2 - 1, 1 - (y / window.innerHeight) * 2)) }))
  }
  window.addEventListener('gallery-tap', onTap)
  const stage = document.getElementById('collection')

  // Bloom only catches light brighter than white: glints on metal, glass edges and the sun.
  let composer: EffectComposer | null = null
  if (!o.mobile && !o.lite) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true, resolveDepthBuffer: false, resolveStencilBuffer: false })
    composer = keep(new EffectComposer(renderer, rt))
    composer.setPixelRatio(pr)
    composer.setSize(window.innerWidth, window.innerHeight)
    composer.addPass(new RenderPass(scene, camera))
    composer.addPass(keep(new UnrealBloomPass(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2), 0.16, 0.5, 1.25)))
    composer.addPass(keep(new OutputPass()))
  }
  const top = new THREE.Color(), bottom = new THREE.Color(), c2 = new THREE.Color()

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight)
    composer?.setSize(window.innerWidth, window.innerHeight)
    fit()
  }

  // the sky colours as they look on screen
  const shades = SKIES.map((c) => [0, 1].map((k) => new THREE.Color(c[k]).convertLinearToSRGB()))
  const seen = (i: number, k: number) => shades[i][k]

  let slow = 0
  const adapt = (dt: number) => {
    slow = dt > 0.028 ? slow + (dt >= 0.05 ? 3 : 1) : Math.max(0, slow - 1)
    if (slow > 50 && pr > 0.75) { pr = Math.max(0.75, pr - 0.25); renderer.setPixelRatio(pr); composer?.setPixelRatio(pr); slow = 0 }
  }

  requestAnimationFrame(() => o.onReady())

  return {
    resize,
    scene,
    /** The sharpness is already as low as it goes. */
    get lowest() { return pr <= 0.75 },
    /** s: continuous world index. Returns how much of the white veil to show (0..1) and its colour. */
    render(t: number, dt: number, s: number) {
      if (!Number.isFinite(dt) || dt < 0) dt = 0.016
      adapt(dt)
      const i = Math.min(WORLD_COUNT - 2, Math.max(0, Math.floor(s)))
      const f = clamp(s - i)
      const e = smooth(f)
      world = s
      pos.copy(camAt(i)).lerp(camAt(i + 1), e)
      pos.y += Math.sin(Math.PI * f) * 7
      // leaving home, stay level and fly between the letters before climbing
      if (i === HOME) pos.y = lerp(camAt(HOME).y, pos.y, smooth(clamp((f - 0.12) / 0.38)))
      look.copy(lookAt(i)).lerp(lookAt(i + 1), e)
      look.y += Math.sin(Math.PI * f) * 5
      const k = o.reduced ? 1 : 1 - Math.exp(-dt * 3)
      mouse.sx += (mouse.x - mouse.sx) * k
      mouse.sy += (mouse.y - mouse.sy) * k
      if (!o.reduced) {
        pos.x += mouse.sx * 2.2 + Math.sin(t * 0.25) * 0.4
        pos.y += -mouse.sy * 1.2 + Math.sin(t * 0.4) * 0.15
      }
      camera.position.copy(pos)
      camera.lookAt(look)

      // scenes sit beside (or above) their text card, or in the centre when there is none
      const w = window.innerWidth, h = window.innerHeight
      const shift = smooth(clamp((f - 0.35) / 0.3))
      if (w > 900) {
        const at = (k: number) => (centred(k) ? 0.5 : o.sides[k] ?? 0.5)
        camera.setViewOffset(w * 1.42, h, lerp(at(i), at(i + 1), shift) * w * 0.42, 0, w, h)
      } else {
        const up = lerp(centred(i) ? 0 : 0.5, centred(i + 1) ? 0 : 0.5, shift)
        camera.setViewOffset(w, h * (1 + up), 0, h * up, w, h)
      }
      camera.updateMatrixWorld()

      // the sky changes while you are inside the clouds
      const m = smooth(clamp((f - 0.3) / 0.4))
      top.copy(seen(i, 0)).lerp(c2.copy(seen(i + 1, 0)), m)
      bottom.copy(seen(i, 1)).lerp(c2.copy(seen(i + 1, 1)), m)
      skyMat.uniforms.top.value.copy(top)
      skyMat.uniforms.bottom.value.copy(bottom)
      top.set(SKIES[i][0]).lerp(c2.set(SKIES[i + 1][0]), m)
      bottom.set(SKIES[i][1]).lerp(c2.set(SKIES[i + 1][1]), m)
      ;(scene.fog as THREE.Fog).color.copy(bottom)
      hemi.color.copy(top).lerp(c2.set('#ffffff'), 0.55)
      sky.position.copy(camera.position)
      sun.position.copy(look).add(tmp.set(30, 45, 25))
      sun.target.position.copy(look)

      worlds.forEach((g, k) => {
        g.visible = Math.abs(s - k) < 0.995
        if (g.visible && !o.reduced) g.position.y = P(k).y + Math.sin(t * 0.5 + k) * 0.25
      })
      banks.forEach((b, k) => { b.visible = s > k - 0.2 && s < k + 1.2 })
      for (const j in beside) {
        const far = Math.abs(s - Number(j))
        if (far >= 0.995) continue
        const { group, update } = beside[j]
        let at: THREE.Vector3 | null = null
        if (ndc.x < 2 && !o.reduced) {
          caster.setFromCamera(ndc, camera)
          plane.set(FRONT, -group.getWorldPosition(spot).z)
          at = caster.ray.intersectPlane(plane, hit)
          if (at) group.worldToLocal(at)
        }
        frame.t = o.reduced ? 3 : t
        frame.dt = dt
        frame.a = o.reduced ? 1 : clamp(1 - (far - 0.06) / 0.4)
        frame.mx = mouse.sx
        frame.my = mouse.sy
        frame.at = at
        update(frame)
      }
      root.classList.toggle('can-hold', !held && over.free && !!gripAt(over.x, over.y))
      if (s < 1) {
        caster.setFromCamera(ndc, camera)
        home.update(t, dt, s, ndc.x < 2 ? caster.ray : null)
      }
      if (Math.abs(s - GALLERY) < 1) {
        const over = ndc.x < 2 ? pick(ndc) : -1
        gallery.update(t, dt, over, mouse.sx, mouse.sy)
        if (stage) stage.style.cursor = over >= 0 ? 'pointer' : ''
      }
      if (composer) composer.render(dt)
      else renderer.render(scene, camera)
      const veil = o.reduced ? 0 : Math.pow(Math.sin(Math.PI * f), 4) * 0.72
      return { veil, tint: '#' + bottom.clone().lerp(c2.set('#ffffff'), 0.5).getHexString() }
    },
    dispose() {
      window.removeEventListener('pointermove', onMove)
      letGo()
      root.classList.remove('can-hold')
      window.removeEventListener('pointermove', onHover)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', letGo)
      window.removeEventListener('pointercancel', letGo)
      window.removeEventListener('blur', letGo)
      window.removeEventListener('gallery', onGallery)
      window.removeEventListener('gallery-tap', onTap)
      trash.forEach((d) => d.dispose())
      renderer.dispose()
    },
  }
}
