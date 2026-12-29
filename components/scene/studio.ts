// Light, materials and framed art shared by the gallery-in-the-sky scenes.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Piece } from '@/lib/gallery'
import type { Grip } from './grip'

export type Keep = <T extends { dispose: () => void }>(x: T) => T
export type Studio = ReturnType<typeof createStudio>
/** What a scene gets on every frame. */
export type Frame = {
  t: number
  dt: number
  a: number // 0 = still inside the clouds, 1 = arrived
  mx: number // pointer, -0.5 to 0.5
  my: number
  at: THREE.Vector3 | null // pointer on the scene's own z = 0 plane, null on touch screens
}
/** A scene centred on its origin. `size` is the half width and half height that must stay visible. `grips` can be turned by hand. */
export type Scene = { group: THREE.Group; size: [number, number]; tilt: number; grips?: Grip[]; update: (f: Frame) => void }

const clamp = (v: number) => Math.max(0, Math.min(1, v))
/** Arrival of the k-th object of a scene: each one starts a little after the one before. */
export const settle = (a: number, k = 0) => { const v = clamp(a * 1.7 - k * 0.1); return 1 - Math.pow(1 - v, 3) }

/** A bright sky with a few very bright soft boxes: this is what metal and glass reflect. */
function environment(renderer: THREE.WebGLRenderer, keep: Keep) {
  const scene = new THREE.Scene()
  const dome = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d;
      void main(){
        float y = normalize(d).y, x = normalize(d).x;
        vec3 c = mix(vec3(.62, .74, 1.), vec3(.07, .24, .92), smoothstep(.02, .4, y));
        c = mix(c, vec3(.03, .06, .34), smoothstep(.4, .95, y));
        vec3 low = mix(vec3(.9, .16, .4), vec3(.1, .05, .36), smoothstep(-.08, -.6, y));
        c = mix(low, c, smoothstep(-.06, .03, y));
        c += vec3(.35, .1, .0) * smoothstep(.2, 1., x) * smoothstep(.4, 0., abs(y));
        gl_FragColor = vec4(c, 1.);
      }`,
  }))
  scene.add(dome)
  const box = (x: number, y: number, z: number, w: number, h: number, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.97, 0.92).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    scene.add(m)
  }
  box(-26, 17, 18, 3, 26, 4.5)
  box(27, 12, 12, 3, 26, 4.5)
  box(4, 33, 6, 26, 3, 5)
  box(0, 6, -34, 40, 4, 2.5)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const rt = keep(pmrem.fromScene(scene, 0.012))
  pmrem.dispose()
  scene.traverse((m) => { if (m instanceof THREE.Mesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose() } })
  return rt.texture
}

/** Slow, tileable waves, so flat metal faces reflect like liquid instead of like a mirror tile. */
function ripples(keep: Keep) {
  const n = 256
  const data = new Uint8Array(n * n * 4)
  const TAU = Math.PI * 2
  const h = (x: number, y: number) => {
    const u = (x / n) * TAU, v = (y / n) * TAU
    return Math.sin(u + Math.sin(v) * 1.4) + 0.6 * Math.sin(2 * v + Math.cos(u) * 1.8) + 0.3 * Math.sin(3 * u - 2 * v + Math.sin(v * 2))
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = (h(x + 1, y) - h(x - 1, y)) * 9, dy = (h(x, y + 1) - h(x, y - 1)) * 9
    const l = Math.hypot(dx, dy, 1), k = (y * n + x) * 4
    data[k] = (-dx / l * 0.5 + 0.5) * 255
    data[k + 1] = (-dy / l * 0.5 + 0.5) * 255
    data[k + 2] = (1 / l * 0.5 + 0.5) * 255
    data[k + 3] = 255
  }
  const t = keep(new THREE.DataTexture(data, n, n))
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

// Abstract prints that fill a frame until Sina's own image arrives. Never NFT look-alikes.
const INKS = [
  ['#ffe9d6', '#ff5d73', '#ffb545', '#2437c9', '#7ad3ff'],
  ['#e8f4ff', '#1746e0', '#59c3ff', '#ff8a5c', '#ffd9e6'],
  ['#fff1c9', '#ff7a3d', '#e0317a', '#5b2bd6', '#ffc93f'],
  ['#e6fff6', '#00a389', '#0c4d8f', '#ffcf56', '#ff7f9f'],
  ['#f4e9ff', '#7a3cff', '#ff5fa8', '#ffb36b', '#2a1a78'],
  ['#ffe3ec', '#e8326d', '#ff9d6e', '#2b2a83', '#8fd8ff'],
]
function print(kind: number, size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const x = c.getContext('2d')!
  const [bg, a, b, d, e] = INKS[kind % INKS.length]
  const S = size
  const grad = (y0: number, y1: number, p: string, q: string) => { const g = x.createLinearGradient(0, y0 * S, S * 0.3, y1 * S); g.addColorStop(0, p); g.addColorStop(1, q); return g }
  const disc = (u: number, v: number, r: number, f: string | CanvasGradient) => { x.fillStyle = f; x.beginPath(); x.arc(u * S, v * S, r * S, 0, 7); x.fill() }
  x.fillStyle = grad(0, 1, bg, e)
  x.fillRect(0, 0, S, S)
  switch (kind % 6) {
    case 0: { // sun over dunes
      disc(0.62, 0.36, 0.23, grad(0.1, 0.6, b, a))
      ;[[0.56, a], [0.68, b], [0.8, d]].forEach(([y, col], k) => {
        x.fillStyle = grad(y as number, 1.1, col as string, k === 2 ? '#121b66' : d)
        x.beginPath(); x.moveTo(0, S)
        for (let u = 0; u <= 1.001; u += 0.02) x.lineTo(u * S, ((y as number) + Math.sin(u * 4 + k * 2.1) * 0.07) * S)
        x.lineTo(S, S); x.fill()
      })
      break
    }
    case 1: // nested arches
      for (let k = 0; k < 6; k++) {
        const r = 0.43 - k * 0.068
        x.fillStyle = grad(0.1, 1, [a, bg, b, d, e, a][k], [d, e, a, a, bg, b][k])
        x.beginPath(); x.arc(S / 2, S * 0.52, r * S, Math.PI, 0); x.lineTo((0.5 + r) * S, S); x.lineTo((0.5 - r) * S, S); x.fill()
      }
      break
    case 2: // ribbons
      for (let k = 0; k < 9; k++) {
        x.fillStyle = grad(k / 9, k / 9 + 0.4, [a, b, d, e][k % 4], [b, a, e, d][k % 4])
        x.beginPath()
        for (let u = -0.02; u <= 1.03; u += 0.02) x.lineTo(u * S, (k * 0.125 - 0.02 + Math.sin(u * 5 + k * 0.45) * 0.1) * S)
        x.lineTo(S * 1.03, S * 1.2); x.lineTo(0, S * 1.2); x.fill()
      }
      break
    case 3: // eclipse
      for (let k = 0; k < 9; k++) disc(0.5 + k * 0.012, 0.5 - k * 0.01, 0.46 - k * 0.045, grad(0.1, 0.9, [d, a, e, a][k % 4], [a, d, b, e][k % 4]))
      disc(0.6, 0.42, 0.1, b)
      break
    case 4: { // quarter-circle tiles
      const n = 4, q = S / n
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const r = (i * 7 + j * 13 + i * j * 3) % 4
        x.fillStyle = [bg, a, d, b][(i + j * 2) % 4]
        x.fillRect(i * q, j * q, q + 1, q + 1)
        x.save(); x.beginPath(); x.rect(i * q, j * q, q, q); x.clip()
        x.fillStyle = [b, e, a, d][(i * 2 + j) % 4]
        x.beginPath(); x.arc((i + (r & 1)) * q, (j + (r >> 1)) * q, q, 0, 7); x.fill()
        x.restore()
      }
      break
    }
    default: { // overlapping petals
      x.globalCompositeOperation = 'multiply'
      for (let k = 0; k < 8; k++) {
        const t = (k / 8) * Math.PI * 2
        x.globalAlpha = 0.8
        x.fillStyle = grad(0, 1, [a, b, e, d][k % 4], [b, e, a, e][k % 4])
        x.beginPath(); x.ellipse(S / 2 + Math.cos(t) * S * 0.2, S / 2 + Math.sin(t) * S * 0.2, S * 0.24, S * 0.11, t, 0, 7); x.fill()
      }
      x.globalAlpha = 1
      x.globalCompositeOperation = 'source-over'
    }
  }
  const img = x.getImageData(0, 0, S, S)
  for (let k = 0; k < img.data.length; k += 4) { const g = (Math.random() - 0.5) * 13; img.data[k] += g; img.data[k + 1] += g; img.data[k + 2] += g }
  x.putImageData(img, 0, 0)
  return c
}

export function createStudio(renderer: THREE.WebGLRenderer, keep: Keep, mobile: boolean, fontFamily: string) {
  const env = environment(renderer, keep)
  const waves = ripples(keep)
  waves.repeat.set(0.045, 0.045)

  const chrome = keep(new THREE.MeshPhysicalMaterial({
    color: '#e6ebff', metalness: 1, roughness: 0.09, envMap: env, envMapIntensity: 1.15,
    normalMap: waves, normalScale: new THREE.Vector2(0.42, 0.42),
    iridescence: 0.35, iridescenceIOR: 1.5, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 380,
  }))
  const pearl = keep(new THREE.MeshPhysicalMaterial({ color: '#efeaf0', metalness: 0, roughness: 0.42, envMap: env, envMapIntensity: 0.18, clearcoat: 0.5, clearcoatRoughness: 0.12, emissive: '#fff3ea', emissiveIntensity: 0.24 }))
  const gold = keep(new THREE.MeshStandardMaterial({ color: '#ffc27a', metalness: 1, roughness: 0.16, envMap: env, envMapIntensity: 1.2 }))
  // Only the reflection is added on top of the art, so its colours stay true.
  // Phones skip the composer and blend in sRGB, where the same reflection looks far brighter.
  const gloss = keep(new THREE.MeshStandardMaterial({ color: '#000000', metalness: 0, roughness: 0.05, envMap: env, envMapIntensity: mobile ? 0.12 : 1.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))

  const glass = keep(new THREE.MeshPhysicalMaterial({ color: '#f4fbff', transparent: true, opacity: 0.5, roughness: 0.06, metalness: 0, envMap: env, envMapIntensity: 0.5, clearcoat: 1, depthWrite: false }))
  /** Glossy coloured lacquer. */
  const lacquer = (color: string, map: THREE.Texture | null = null) =>
    keep(new THREE.MeshPhysicalMaterial({ color, map, metalness: 0, roughness: 0.34, envMap: env, envMapIntensity: 0.22, clearcoat: 0.9, clearcoatRoughness: 0.08, emissive: map ? '#ffffff' : color, emissiveMap: map, emissiveIntensity: 0.3 }))

  const loader = new THREE.TextureLoader()
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const cache = new Map<string, THREE.Texture>()
  const art = (p: Piece | undefined, seed: number) => {
    const key = p?.src ?? `print-${seed % 6}`
    const hit = cache.get(key)
    if (hit) return hit
    let t: THREE.Texture
    if (p?.src) {
      t = loader.load(p.src, (img) => {
        const { width: w, height: h } = img.image as HTMLImageElement
        // crop to a square around the centre, and keep pixel art crisp
        img.repeat.set(Math.min(1, h / w), Math.min(1, w / h))
        img.offset.set((1 - img.repeat.x) / 2, (1 - img.repeat.y) / 2)
        if (Math.max(w, h) <= 200) img.magFilter = THREE.NearestFilter
        img.needsUpdate = true
      })
    } else t = new THREE.CanvasTexture(print(seed, mobile ? 384 : 640))
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = aniso
    cache.set(key, keep(t))
    return t
  }

  const slab = keep(new RoundedBoxGeometry(1.1, 1.1, 0.07, mobile ? 3 : 5, 0.032))
  const plane = keep(new THREE.PlaneGeometry(1, 1))
  /** One framed piece, one unit wide: polished frame, true-colour art, glass on top. */
  const framed = (map: THREE.Texture, glass = true, frame: THREE.Material = pearl) => {
    const g = new THREE.Group()
    const mat = keep(new THREE.MeshBasicMaterial({ map, toneMapped: false }))
    const pic = new THREE.Mesh(plane, mat)
    pic.position.z = 0.0365
    g.add(new THREE.Mesh(slab, frame), pic)
    if (glass) {
      const over = new THREE.Mesh(plane, gloss)
      over.position.z = 0.04
      g.add(over)
    }
    return { g, pic, mat }
  }

  const plateMat = keep(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.4, envMap: env, envMapIntensity: 0.08, clearcoat: 0.5, clearcoatRoughness: 0.15, emissive: '#ffffff', emissiveIntensity: 0.32 }))
  /** A white name plate, `h` world units tall and as wide as its text needs. */
  const plaque = (text: string, h: number, ink = '#1b2233') => {
    const px = 84, font = `700 ${px}px ${fontFamily}`
    const c = document.createElement('canvas')
    const x = c.getContext('2d')!
    x.font = font
    c.width = Math.ceil(x.measureText(text).width) + 24
    c.height = Math.round(px * 1.5)
    x.font = font
    x.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr'
    x.fillStyle = ink
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText(text, c.width / 2, c.height / 2 + px * 0.05)
    const map = keep(new THREE.CanvasTexture(c))
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = aniso
    const th = h * 0.8, tw = (th * c.width) / c.height, w = tw + h * 0.55
    const g = new THREE.Group()
    const words = new THREE.Mesh(keep(new THREE.PlaneGeometry(tw, th)), keep(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })))
    words.position.z = h * 0.1 + 0.012
    g.add(new THREE.Mesh(keep(new RoundedBoxGeometry(w, h, h * 0.2, mobile ? 3 : 5, h * 0.095)), plateMat), words)
    return { g, w }
  }

  const dot = (() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const x = c.getContext('2d')!
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)')
    x.fillStyle = g
    x.fillRect(0, 0, 64, 64)
    return keep(new THREE.CanvasTexture(c))
  })()
  /** Sunlit dust drifting through the air. */
  const motes = (n: number, w: number, h: number, d: number) => {
    const pos = new Float32Array(n * 3)
    for (let k = 0; k < n; k++) pos.set([(Math.random() - 0.5) * w, (Math.random() - 0.5) * h, (Math.random() - 0.5) * d], k * 3)
    const geo = keep(new THREE.BufferGeometry())
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const m = keep(new THREE.PointsMaterial({ map: dot, size: 0.16, transparent: true, depthWrite: false, opacity: 0.85, color: new THREE.Color(1.5, 1.35, 1.1) }))
    return new THREE.Points(geo, m)
  }

  return { env, chrome, pearl, gold, gloss, glass, lacquer, art, framed, plaque, motes, dot, plane, aniso }
}
