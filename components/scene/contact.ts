// Contact: messages on their way. Paper planes loop through a gold ring, trailing light behind them.
import * as THREE from 'three'
import { settle, type Keep, type Scene, type Studio } from './studio'

const TAIL = 30

/** A folded paper dart, nose towards +z. */
function dart() {
  const nose = [0, 0, 1.7], l = [-1.15, 0.24, -1], r = [1.15, 0.24, -1], li = [-0.13, 0.1, -1.05], ri = [0.13, 0.1, -1.05], keel = [0, -0.5, -0.9]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute([nose, li, l, nose, r, ri, nose, keel, li, nose, ri, keel].flat(), 3))
  const p = g.attributes.position, uv: number[] = []
  for (let k = 0; k < p.count; k++) uv.push(p.getX(k) * 4 + p.getY(k) * 6, p.getZ(k) * 3.6)
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

/** A sideways figure of eight that passes through the ring twice, always in the same direction. */
const path = (a: number, k: number, out: THREE.Vector3) => {
  const z = Math.sin(2 * a) * 3.4
  return out.set(Math.sin(a) * (4.4 + k * 0.2), Math.sin(a + k * 2.1) * 1.3 - Math.sin(k * 2.1) * 1.3 * Math.cos(a) + (k - 1.5) * 0.5 - z * 0.42, z)
}
// up and away to the right, with both wings turned towards the viewer
const NOSE = new THREE.Vector3(0.8, 0.46, -0.34).normalize()
const SIDE = new THREE.Vector3(-0.1, 0.75, 0.75).cross(NOSE).normalize()
const POSE = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(SIDE, NOSE.clone().cross(SIDE), NOSE))

export function createContact(studio: Studio, keep: Keep, mobile: boolean): Scene {
  const group = new THREE.Group()
  const rings = [[3.25, 0.15, 'gold'], [3.62, 0.07, 'pearl'], [2.95, 0.04, 'pearl']].map(([r, w, m]) => {
    const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(r as number, w as number, 18, 160)), studio[m as 'gold' | 'pearl'])
    group.add(ring)
    return ring
  })

  const geo = keep(dart())
  const metal = keep(studio.chrome.clone())
  metal.side = THREE.DoubleSide
  metal.envMapIntensity = 0.85
  const hero = new THREE.Mesh(geo, metal)
  group.add(hero)

  const paper = keep(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.5, side: THREE.DoubleSide, envMap: studio.env, envMapIntensity: 0.15, emissive: '#ffe9dc', emissiveIntensity: 0.35 }))
  const light = keep(new THREE.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
  const planes = Array.from({ length: mobile ? 3 : 4 }, (_, k) => {
    const m = new THREE.Mesh(geo, paper)
    m.up.set(0, 0.85, 0.55)
    const tail = keep(new THREE.BufferGeometry())
    const pos = new THREE.BufferAttribute(new Float32Array(TAIL * 6), 3)
    const col = new Float32Array(TAIL * 8), idx: number[] = []
    for (let j = 0; j < TAIL; j++) {
      const v = Math.pow(1 - j / (TAIL - 1), 1.6) * 0.8
      col.set([1, 1, 1, v, 1, 1, 1, v], j * 8)
      if (j < TAIL - 1) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2)
    }
    tail.setAttribute('position', pos)
    tail.setAttribute('color', new THREE.BufferAttribute(col, 4))
    tail.setIndex(idx)
    const ribbon = new THREE.Mesh(tail, light)
    ribbon.frustumCulled = false
    group.add(m, ribbon)
    return { m, pos, ribbon, k, ph: (k / (mobile ? 3 : 4)) * Math.PI * 2, speed: 0.42 + k * 0.03 }
  })

  const lean = new THREE.Euler(), roll = new THREE.Quaternion(), FORWARD = new THREE.Vector3(0, 0, 1)
  const p = new THREE.Vector3(), n = new THREE.Vector3(), world = new THREE.Vector3()
  return {
    group,
    size: [5.3, 4.3],
    tilt: 0.14,
    update({ t, a, mx, my }) {
      rings.forEach((r, k) => {
        const s = settle(a, k)
        r.scale.setScalar(0.4 + s * 0.6)
        r.rotation.set(my * 0.2, 0.32 + mx * 0.4 + (1 - s) * 2 + (k ? Math.sin(t * 0.4 + k * 2) * 0.1 : 0), 0)
      })
      const f = settle(a, 2)
      hero.position.set(0.15 + mx * 0.8 - (1 - f) * 8, 0.1 + Math.sin(t * 0.7) * 0.18 - my * 0.6 - (1 - f) * 5, 0.6)
      hero.quaternion.setFromEuler(lean.set(my * 0.4, mx * 0.6, Math.sin(t * 0.5) * 0.06)).multiply(POSE).multiply(roll.setFromAxisAngle(FORWARD, Math.sin(t * 0.55) * 0.22 + (1 - f) * 2))
      hero.scale.set(1.25, 1.5, 1.6)

      planes.forEach((q) => {
        const w = q.ph + t * q.speed, s = settle(a, 3 + q.k)
        path(w, q.k, p)
        q.m.position.copy(p)
        path(w + 0.04, q.k, n)
        // lookAt works in world space
        q.m.lookAt(world.copy(n).applyMatrix4(group.matrixWorld))
        q.m.rotateZ(Math.sin(w) * 0.5)
        q.m.scale.setScalar(Math.max(0.001, 0.5 * s))
        for (let j = 0; j < TAIL; j++) {
          path(w - 0.05 - j * 0.028, q.k, n)
          const h = 0.055 * (1 - j / TAIL) * s
          q.pos.setXYZ(j * 2, n.x, n.y + h, n.z)
          q.pos.setXYZ(j * 2 + 1, n.x, n.y - h, n.z)
        }
        q.pos.needsUpdate = true
      })
    },
  }
}
