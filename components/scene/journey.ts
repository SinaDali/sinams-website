// Journey: glass steps climbing through the clouds, one per milestone,
// with a chrome ball hopping from the first one up to today.
import * as THREE from 'three'
import { settle, type Keep, type Scene, type Studio } from './studio'

const HOP = 1.15 // seconds from one step to the next
const REST = 2.6 // seconds at the top before it starts again
const BALL = 0.46

export function createJourney(studio: Studio, keep: Keep, milestones: string[]): Scene {
  const group = new THREE.Group()
  const n = milestones.length
  const disc = keep(new THREE.CylinderGeometry(1.25, 1.25, 0.2, 72))
  const rim = keep(new THREE.TorusGeometry(1.27, 0.075, 14, 96))
  const under = keep(new THREE.CylinderGeometry(0.95, 0.12, 0.62, 64))

  const steps = milestones.map((when, k) => {
    const g = new THREE.Group()
    const last = k === n - 1
    const top = new THREE.Mesh(disc, last ? studio.pearl : studio.glass)
    const ring = new THREE.Mesh(rim, studio.gold)
    ring.rotation.x = Math.PI / 2
    const keel = new THREE.Mesh(under, studio.pearl)
    keel.position.y = -0.44
    g.add(keel, ring, top)
    const side = k % 2 ? 1 : -1
    const { g: plate, w } = studio.plaque(when, 0.86, last ? '#b3204f' : '#4a2fd0')
    plate.position.set(side * (1.05 + w / 2), 0.42, 0.55)
    g.add(plate)
    group.add(g)
    const at = new THREE.Vector3(side * (1.65 - k * 0.06), -4.6 + k * 1.6, 1.8 - k * 0.95)
    return { g, at, side, dip: 0 }
  })

  // a gold halo behind the last step: today
  const halo = new THREE.Mesh(keep(new THREE.TorusGeometry(1.5, 0.07, 14, 120)), studio.gold)
  halo.position.copy(steps[n - 1].at).add(new THREE.Vector3(0, 0.6, -0.9))
  group.add(halo)

  // a thin thread of gold ties the steps together
  const curve = new THREE.CatmullRomCurve3(steps.map((s) => s.at.clone().add(new THREE.Vector3(0, -0.62, 0))))
  const thread = new THREE.Mesh(keep(new THREE.TubeGeometry(curve, 160, 0.035, 8)), studio.gold)
  group.add(thread)

  const ball = new THREE.Mesh(keep(new THREE.SphereGeometry(BALL, 48, 32)), studio.chrome)
  const shade = new THREE.Mesh(studio.plane, keep(new THREE.MeshBasicMaterial({ map: studio.dot, color: '#4a2f8f', transparent: true, opacity: 0.45, depthWrite: false })))
  shade.rotation.x = -Math.PI / 2
  shade.renderOrder = 2
  group.add(ball, shade)
  const total = (n - 1) * HOP + REST
  const from = new THREE.Vector3(), to = new THREE.Vector3()

  return {
    group,
    size: [4.9, 5.4],
    tilt: 0.2,
    update({ t, dt, a, mx, my }) {
      const c = t % total
      const i = Math.min(n - 1, Math.floor(c / HOP))
      const u = i === n - 1 ? 0 : c / HOP - i
      steps.forEach((s, k) => {
        const p = settle(a, k)
        // the step gives a little when the ball lands on it
        const hit = k === i ? Math.exp(-(i === n - 1 ? c - (n - 1) * HOP : u * HOP) * 5) * 0.16 : 0
        s.dip += (hit - s.dip) * Math.min(1, dt * 18)
        s.g.position.set(s.at.x, s.at.y + Math.sin(t * 0.7 + k) * 0.06 - s.dip - (1 - p) * 5, s.at.z)
        s.g.scale.setScalar(Math.max(0.001, p))
        s.g.rotation.y = s.side * (1 - p) * 1.2
      })
      thread.scale.setScalar(Math.max(0.001, settle(a, 1)))
      from.copy(steps[i].g.position)
      to.copy(steps[Math.min(n - 1, i + 1)].g.position)
      ball.position.lerpVectors(from, to, u)
      ball.position.y += 0.1 + BALL + 4 * u * (1 - u) * 1.15
      // it slips out of sight at the top and comes back on the first step
      const out = Math.min(1, Math.max(0, (total - c) / 0.4)), into = Math.min(1, c / 0.35)
      ball.scale.setScalar(Math.max(0.001, Math.min(out, into) * settle(a, 5)))
      ball.rotation.set(-t * 1.6, 0, 0)
      shade.position.copy(u < 0.5 ? from : to)
      shade.position.y += 0.115
      const near = Math.max(0.001, Math.abs(u - 0.5) * 2) * ball.scale.x
      shade.scale.set(1.5 * near, 1.5 * near, 1)
      halo.rotation.z = t * 0.2
      halo.scale.setScalar(Math.max(0.001, settle(a, 6)) * (1 + Math.sin(t * 1.4) * 0.02))
      group.rotation.set(my * 0.1, mx * 0.35, 0)
    },
  }
}
