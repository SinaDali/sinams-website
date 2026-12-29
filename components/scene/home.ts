// Home: the name in liquid chrome, with framed art drifting around it.
// On arrival the letters come together inside a cloud, which then opens. The pointer pushes them; scrolling flies the camera straight through them.
import * as THREE from 'three'
import type { Piece } from '@/lib/gallery'
import { buildWord } from './lettering'
import type { Keep, Studio } from './studio'

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const START = 0.5 // seconds the cloud stays closed
const settle = (t: number) => 1 - Math.pow(1 - clamp(t), 4)

// x and y in halves of the visible screen, z in world units, then size
const WIDE: [number, number, number, number][] = [
  [-0.84, 0.36, -5, 3.3], [-0.4, 0.56, -13, 2.7], [0.34, 0.6, -15, 2.9], [0.83, 0.4, -4, 3.3],
  [-0.74, -0.62, 1.5, 2.7], [0.76, -0.56, 2, 2.4], [-1.12, -0.12, -9, 3.2], [1.14, -0.02, -11, 3.4],
]
const TALL: [number, number, number, number][] = [
  [-0.66, -0.3, 1, 2.3], [0.68, -0.36, -1, 2.5], [0.02, -0.26, -9, 2.6], [1.02, 0.5, -10, 2.8],
  [-0.98, 0.5, -11, 2.8], [0, 0.98, -14, 3], [-1.5, 0.1, -9, 2.2], [1.5, 0.1, -9, 2.2],
]

export function createHome(studio: Studio, keep: Keep, o: { mobile: boolean; reduced: boolean; intro: boolean; art: Piece[]; clouds: THREE.Texture[] }) {
  const group = new THREE.Group()
  group.name = 'home'
  const H = 3
  const words = ['SINA', 'DALI'].map((w) => buildWord(w, H, o.mobile ? 3 : 5))
  const SPACE = 1.35
  const lineWidth = words[0].width + words[1].width + SPACE

  const letters = words.flatMap((w, row) => w.letters.map((l) => {
    const m = new THREE.Mesh(keep(l.geo), studio.chrome)
    group.add(m)
    return { m, row, x: l.x, rest: new THREE.Vector3(), push: 0, tx: 0, ty: 0 }
  }))

  const panels = WIDE.map((_, k) => {
    const { g } = studio.framed(studio.art(o.art[k % Math.max(1, o.art.length)], k))
    group.add(g)
    return { g, rest: new THREE.Vector3(), size: 1, lift: 0, tx: 0, ty: 0 }
  })

  const motes = studio.motes(o.mobile ? 60 : 150, 46, 24, 30)
  group.add(motes)

  // the cloud that hides the name at first: a few puffs around every letter
  const each = o.mobile ? 2 : 3
  const puffs = !o.intro || o.reduced ? [] : letters.flatMap((l, i) => Array.from({ length: each }, (_, k) => {
    const r = (n: number) => { const v = Math.sin(i * 91.7 + k * 37.3 + n * 311.7) * 43758.5; return v - Math.floor(v) }
    const mat = keep(new THREE.SpriteMaterial({ map: o.clouds[(i + k) % o.clouds.length], transparent: true, depthWrite: false }))
    const sp = new THREE.Sprite(mat)
    sp.visible = false
    group.add(sp)
    return { sp, mat, l, x: (r(1) - 0.5) * 2.6, y: ((k + 0.5) / each - 0.5) * 3.4 + (r(2) - 0.5), z: 1.4 + r(3) * 2.4, size: 6 + r(4) * 2.4 }
  }))

  let halfW = 10
  let clock = o.intro ? 0 : 60
  const local = new THREE.Vector3()
  const p = new THREE.Vector3()

  return {
    group,
    /** Places everything for this screen shape. Returns the camera: distance, height and look height. */
    layout(aspect: number, tan: number) {
      const tall = aspect < 0.95
      const w = tall ? Math.max(words[0].width, words[1].width) : lineWidth
      const d = Math.max(w / ((tall ? 0.8 : aspect < 1.5 ? 0.78 : 0.66) * 2 * tan * aspect), tall ? 14 : 19)
      const halfH = d * tan
      halfW = halfH * aspect
      const look = -halfH * (tall ? 0.36 : 0.2)
      letters.forEach((l) => {
        if (tall) l.rest.set(l.x, l.row ? -H * 0.62 : H * 0.62, 0)
        else l.rest.set(l.x + (l.row ? 1 : -1) * (lineWidth / 2 - words[l.row].width / 2), 0, 0)
      })
      const spots = tall ? TALL : WIDE
      panels.forEach((q, k) => {
        const [x, y, z, s] = spots[k]
        const depth = (d - z) / d // keep the same place on screen whatever the depth
        q.rest.set(x * halfW * depth, look + (y * halfH - look * 0.4) * depth, z)
        q.size = s
      })
      return { d, h: look + 0.9, look }
    },
    /** f: 0 = at home, 1 = arrived at the next world. ray: pointer ray, or null on touch screens. */
    update(t: number, dt: number, f: number, ray: THREE.Ray | null) {
      clock += dt * (f > 0.04 ? 4 : 1) // whoever scrolls right away should not have to wait
      const k = 1 - Math.exp(-dt * 7)
      const part = smooth(clamp(f / 0.42))
      const hit = ray && f < 0.2 ? ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -group.position.z), p) : null
      if (hit) local.copy(hit).sub(group.position)

      letters.forEach((l, i) => {
        const near = hit ? Math.exp(-(((local.x - l.rest.x) ** 2 + (local.y - l.rest.y) ** 2) / 7)) : 0
        l.push += (near - l.push) * k
        l.tx += ((hit ? (local.y - l.rest.y) * -0.16 * near : 0) - l.tx) * k
        l.ty += ((hit ? (local.x - l.rest.x) * 0.2 * near : 0) - l.ty) * k
        const a = o.reduced ? 1 : settle((clock - START + 0.2 - (i % 4) * 0.11 - l.row * 0.05) / 1.9)
        const s = 1 - a // how far it still is from its place
        const idle = o.reduced ? 0 : 1
        const side = Math.sign(l.rest.x) || 1
        l.m.position.set(
          l.rest.x + s * Math.cos(i * 1.9) * 1.6 + side * part * (5 + Math.abs(l.rest.x) * 1.1),
          l.rest.y + idle * Math.sin(t * 0.8 + i * 0.7) * 0.09 + s * Math.sin(i * 2.3 + 1) * 1.3 + part * Math.sin(i * 2.4) * 2.5,
          l.rest.z - l.push * 1.5 - s * 9 + part * 3,
        )
        l.m.rotation.set(
          l.tx + s * 1.5 * Math.sin(i * 1.3 + 0.6) + part * Math.sin(i * 3.1) * 0.9,
          l.ty + idle * Math.sin(t * 0.5 + i * 0.55) * 0.11 + s * (i % 2 ? 1.9 : -1.9) + part * side * 0.9,
          part * Math.cos(i * 1.7) * 0.4 + s * Math.cos(i * 2.7) * 0.8,
        )
        l.m.scale.setScalar(0.45 + a * 0.55)
      })

      puffs.forEach(({ sp, mat, l, x, y, z, size }, i) => {
        const b = clamp((clock - START - Math.abs(l.rest.x) * 0.045 - (i % 3) * 0.1) / 2.3)
        sp.visible = b < 1
        if (!sp.visible) return
        const e = smooth(b)
        // it opens from the middle: sideways, up or down, and a little towards the camera
        sp.position.set((l.rest.x + x) * (1 + e * 0.75), l.rest.y + y * (1 + e * 2.6), l.rest.z + z + e * 3.5)
        sp.scale.set(size * (1 + e * 0.7), size * 0.62 * (1 + e * 0.7), 1)
        mat.opacity = 1 - smooth(clamp((b - 0.12) / 0.8))
      })

      panels.forEach((q, i) => {
        const a = o.reduced ? 1 : settle((clock - 1.1 - i * 0.09) / 2)
        q.g.visible = a > 0
        let near = 0
        if (hit && ray) {
          ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -(group.position.z + q.rest.z)), p)
          p.sub(group.position)
          near = Math.exp(-(((p.x - q.rest.x) ** 2 + (p.y - q.rest.y) ** 2) / 5))
          q.tx += ((p.y - q.rest.y) * -0.16 * near - q.tx) * k
          q.ty += ((p.x - q.rest.x) * 0.2 * near - q.ty) * k
        } else { q.tx -= q.tx * k; q.ty -= q.ty * k }
        q.lift += (near - q.lift) * k
        const drift = o.reduced ? 0 : 1
        q.g.position.set(
          q.rest.x * (1 + part * 0.5) + drift * Math.sin(t * 0.23 + i * 1.9) * 0.35,
          q.rest.y + drift * Math.sin(t * 0.42 + i * 1.3) * 0.4 - (1 - a) * 2.5,
          q.rest.z + q.lift * 1.6 - (1 - a) * 16 + part * 5,
        )
        q.g.rotation.set(
          q.tx + drift * Math.sin(t * 0.31 + i) * 0.1,
          q.ty - (q.rest.x / halfW) * 0.42 + drift * Math.sin(t * 0.27 + i * 2.2) * 0.16 + (1 - a) * 1.8,
          drift * Math.sin(t * 0.19 + i * 1.1) * 0.06,
        )
        q.g.scale.setScalar(q.size * (0.2 + a * 0.8) * (1 + q.lift * 0.08))
      })
      if (!o.reduced) motes.rotation.y = t * 0.015
    },
  }
}
