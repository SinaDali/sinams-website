// Work: a framed StrayKin whose pixels break loose and stream over to the OrbitalVerse planet.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Piece } from '@/lib/gallery'
import { createGrip } from './grip'
import { settle, type Keep, type Scene, type Studio } from './studio'

const FRAME = new THREE.Vector3(-2.3, -1.15, 1.4)
const PLANET = new THREE.Vector3(2.35, 2, -0.8)
const PIXELS = ['#ff7a3d', '#e0317a', '#5b2bd6', '#ffc93f', '#ffffff', '#4f8dff']

/** Marbled bands that wrap around without a seam. */
function marble() {
  const W = 512, H = 256, c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')!
  const img = x.createImageData(W, H)
  const stops = [[18, 38, 150], [47, 104, 255], [120, 214, 255], [255, 246, 232], [122, 92, 255]]
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = (i / W) * Math.PI * 2, v = j / H
    const warp = Math.sin(u * 2 + v * 9) * 0.045 + Math.sin(u * 5 - v * 21) * 0.018 + Math.sin(u + v * 4) * 0.05
    const b = (Math.sin((v + warp) * 21) * 0.5 + 0.5) * 0.72 + (Math.sin((v + warp * 1.6) * 47 + 1) * 0.5 + 0.5) * 0.28
    const q = Math.min(3.999, b * 4), s = Math.floor(q), f = q - s, k = (j * W + i) * 4
    for (let ch = 0; ch < 3; ch++) img.data[k + ch] = stops[s][ch] + (stops[s + 1][ch] - stops[s][ch]) * f
    img.data[k + 3] = 255
  }
  x.putImageData(img, 0, 0)
  return c
}

export function createWork(studio: Studio, keep: Keep, o: { mobile: boolean; straykin: Piece }): Scene {
  const group = new THREE.Group()

  // ---- StrayKin ----
  const { g: frame } = studio.framed(studio.art(o.straykin, 4))
  group.add(frame)
  const kin = studio.plaque('StrayKin', 0.8, '#a8480a')
  group.add(kin.g)

  // ---- OrbitalVerse ----
  const map = keep(new THREE.CanvasTexture(marble()))
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.anisotropy = studio.aniso
  const system = new THREE.Group()
  system.position.copy(PLANET)
  const planet = new THREE.Mesh(keep(new THREE.SphereGeometry(1.55, 64, 48)), studio.lacquer('#ffffff', map))
  planet.rotation.z = 0.35
  const rings = new THREE.Group()
  rings.rotation.set(1.25, 0.3, 0)
  ;[[2.15, 0.075, 'gold'], [2.42, 0.03, 'pearl'], [2.62, 0.045, 'gold']].forEach(([r, w, m]) => {
    rings.add(new THREE.Mesh(keep(new THREE.TorusGeometry(r as number, w as number, 12, 140)), studio[m as 'gold' | 'pearl']))
  })
  const moonGeo = keep(new THREE.SphereGeometry(1, 32, 24))
  const moons = [0.26, 0.17].map((size, k) => {
    const m = new THREE.Mesh(moonGeo, k ? studio.lacquer('#ff7f9f') : studio.chrome)
    m.scale.setScalar(size)
    rings.add(m)
    return m
  })
  system.add(planet, rings)
  group.add(system)
  const grip = createGrip(keep, system, [2.1, 1.75, 1.75])
  const verse = studio.plaque('OrbitalVerse', 0.8, '#1f45c9')
  group.add(verse.g)

  // ---- the stream of pixels between them ----
  const N = o.mobile ? 60 : 130
  const paint = studio.lacquer('#ffffff')
  paint.emissiveIntensity = 0 // the glow would be white, whatever the colour of the cube
  paint.color.setScalar(1.4)
  const cubes = new THREE.InstancedMesh(keep(new RoundedBoxGeometry(1, 1, 1, 2, 0.12)), paint, N)
  cubes.frustumCulled = false
  keep(cubes)
  const col = new THREE.Color()
  const seeds = Array.from({ length: N }, (_, k) => {
    cubes.setColorAt(k, col.set(PIXELS[k % PIXELS.length]))
    const r = (n: number) => { const v = Math.sin(k * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v) }
    return { u: r(1), a: r(2) * 6.28, r: Math.sqrt(r(3)), s: 0.1 + r(4) * 0.17, spin: (r(5) - 0.5) * 2.4 }
  })
  group.add(cubes)
  const curve = new THREE.CubicBezierCurve3(
    FRAME.clone().add(new THREE.Vector3(0.2, 1.4, 0.1)), new THREE.Vector3(-3.3, 4.2, 0.6), new THREE.Vector3(-0.8, 4.4, -1.6), PLANET.clone(),
  )
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), m4 = new THREE.Matrix4()

  return {
    group,
    size: [5.2, 4.7],
    tilt: 0.05,
    grips: [grip],
    update({ t, dt, a, mx, my }) {
      const f = settle(a), g = settle(a, 2)
      frame.position.copy(FRAME)
      frame.position.x -= (1 - f) * 7
      frame.position.y += Math.sin(t * 0.6) * 0.1
      frame.rotation.set(my * 0.25, 0.26 + mx * 0.5 + (1 - f) * 1.2, -0.03)
      frame.scale.setScalar(3.9)
      kin.g.position.set(FRAME.x - 0.1, FRAME.y - 2.75 + Math.sin(t * 0.6 - 0.5) * 0.08, FRAME.z + 0.5)
      kin.g.rotation.y = 0.16 + mx * 0.4
      kin.g.scale.setScalar(Math.max(0.001, settle(a, 3)))

      system.position.copy(PLANET)
      system.position.x += (1 - g) * 7
      system.position.y += Math.sin(t * 0.5 + 1.5) * 0.12
      grip.step(dt)
      planet.rotation.set(grip.x, t * 0.16 + grip.y, 0.35)
      rings.rotation.set(1.25 + my * 0.3 + grip.x, 0.3 + mx * 0.4, grip.y * 0.4)
      moons.forEach((m, k) => { const w = t * (0.55 - k * 0.9) + k * 2; const r = k ? 2.62 : 2.15; m.position.set(Math.cos(w) * r, Math.sin(w) * r, 0) })
      verse.g.position.set(PLANET.x + 0.15, PLANET.y - 2.6 + Math.sin(t * 0.5 + 1) * 0.08, PLANET.z + 1.6)
      verse.g.rotation.y = -0.16 + mx * 0.4
      verse.g.scale.setScalar(Math.max(0.001, settle(a, 4)))

      const flow = settle(a, 4)
      seeds.forEach((c, k) => {
        const u = (c.u + t * 0.045) % 1
        curve.getPoint(u, p)
        const spread = Math.sin(u * Math.PI) * 0.75 * c.r
        p.x += Math.cos(c.a + t * 0.3) * spread
        p.y += Math.sin(c.a + t * 0.3) * spread
        p.z += Math.cos(c.a * 2.3) * spread
        const near = Math.min(1, u * 9) * Math.min(1, (1 - u) * 5)
        q.setFromEuler(e.set(t * c.spin, t * c.spin * 0.7 + c.a, 0))
        cubes.setMatrixAt(k, m4.compose(p, q, s3.setScalar(Math.max(0.0001, c.s * near * flow))))
      })
      cubes.instanceMatrix.needsUpdate = true
    },
  }
}
