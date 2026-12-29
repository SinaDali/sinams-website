// ZAXweb3: home base. The name stands on a glass terrace while partners circle in orbit around it.
import * as THREE from 'three'
import { buildWord } from './lettering'
import { settle, type Keep, type Scene, type Studio } from './studio'

const H = 3.1
const FLOOR = -2.2
const LIFT = 0.45
const ORBITS = [
  { r: 5, tilt: [1.32, 0.16], speed: 0.28, mat: 'gold' },
  { r: 4.5, tilt: [1.95, -0.5], speed: -0.22, mat: 'pearl' },
] as const
const COLORS = ['#2fd6bd', '#ff6f7d', '#ffc84a', '#4f8dff', '#ffffff', '#a678ff']

export function createZax(studio: Studio, keep: Keep, mobile: boolean): Scene {
  const group = new THREE.Group()
  const word = buildWord('ZAX', H, mobile ? 3 : 5)
  // the reflection may only show inside the terrace
  const reflected = keep(studio.chrome.clone())
  Object.assign(reflected, { stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 1 })
  const mask = keep(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp }))
  const mirror = new THREE.Group()
  mirror.scale.y = -1
  mirror.position.y = FLOOR * 2
  group.add(mirror)
  const letters = word.letters.map((l) => {
    const geo = keep(l.geo)
    const m = new THREE.Mesh(geo, studio.chrome), twin = new THREE.Mesh(geo, reflected)
    group.add(m)
    mirror.add(twin)
    return { m, twin, x: l.x, push: 0 }
  })
  const tag = studio.plaque('web3', 0.92, '#00786a')
  tag.g.position.set(word.width / 2 - tag.w / 2 + 0.35, -H / 2 + 0.2, 1.1)
  group.add(tag.g)

  // ---- terrace ----
  const flat = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => {
    const m = new THREE.Mesh(keep(geo), mat)
    m.rotation.x = -Math.PI / 2
    m.position.y = FLOOR + y
    group.add(m)
    return m
  }
  flat(new THREE.CircleGeometry(5.3, 96), mask, 0).renderOrder = -1
  flat(new THREE.CircleGeometry(5.3, 96), studio.glass, 0).renderOrder = 1
  flat(new THREE.TorusGeometry(5.3, 0.07, 12, 128), studio.gold, 0)
  flat(new THREE.TorusGeometry(5.55, 0.17, 14, 128), studio.pearl, -0.22)
  flat(new THREE.TorusGeometry(3.6, 0.025, 8, 128), studio.gold, 0.01)

  // ---- partners in orbit ----
  const ball = keep(new THREE.SphereGeometry(1, 40, 28))
  const orbits = ORBITS.map((o, k) => {
    const g = new THREE.Group()
    g.rotation.set(o.tilt[0], o.tilt[1], 0)
    g.position.y = LIFT
    g.add(new THREE.Mesh(keep(new THREE.TorusGeometry(o.r, 0.035, 10, 160)), studio[o.mat]))
    const balls = [0, 1, 2].map((j) => {
      const m = new THREE.Mesh(ball, studio.lacquer(COLORS[k * 3 + j]))
      g.add(m)
      return { m, size: [0.42, 0.3, 0.36][j], ph: (j / 3) * Math.PI * 2 + j * 0.3 }
    })
    group.add(g)
    return { g, balls, ...o }
  })

  return {
    group,
    size: [5.6, 4.5],
    tilt: 0.2,
    update({ t, dt, a, mx, my, at }) {
      const k = 1 - Math.exp(-dt * 7)
      letters.forEach((l, i) => {
        const p = settle(a, i * 1.5)
        const near = at ? Math.exp(-((at.x - l.x) ** 2 + at.y ** 2) / 4) : 0
        l.push += (near - l.push) * k
        const y = LIFT + Math.sin(t * 0.8 + i * 0.9) * 0.08 + l.push * 0.35 + (1 - p) * 7
        l.m.position.set(l.x, y, 0)
        l.m.rotation.set((1 - p) * -0.8, Math.sin(t * 0.5 + i * 0.8) * 0.1 + mx * 0.5 + l.push * 0.35, 0)
        l.twin.position.copy(l.m.position)
        l.twin.rotation.copy(l.m.rotation)
      })
      tag.g.scale.setScalar(Math.max(0.001, settle(a, 5)))
      tag.g.rotation.y = -0.12 + mx * 0.4
      orbits.forEach((o, i) => {
        const p = settle(a, 3 + i * 2)
        o.g.scale.setScalar(Math.max(0.001, p))
        o.g.rotation.y = o.tilt[1] + my * 0.2 + Math.sin(t * 0.2 + i) * 0.05
        o.balls.forEach((b) => {
          const w = b.ph + t * o.speed
          b.m.position.set(Math.cos(w) * o.r, Math.sin(w) * o.r, 0)
          b.m.scale.setScalar(b.size)
        })
      })
    },
  }
}
