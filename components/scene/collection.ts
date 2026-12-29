// Collection: a curved gallery on a glass terrace above the clouds.
// React owns which piece is selected (components/Gallery.tsx); this only draws it.
import * as THREE from 'three'
import type { Piece } from '@/lib/gallery'
import type { Keep, Studio } from './studio'

const R = 11 // radius of the curved wall
const STEP = 0.5 // angle between two pieces
const SIZE = 4
const Y = 3.25

export function createCollection(studio: Studio, keep: Keep, o: { mobile: boolean; reduced: boolean; pieces: Piece[] }) {
  const group = new THREE.Group()

  // ---- terrace: see-through polished floor, so the mirrored pieces show through it ----
  const floorMat = keep(new THREE.MeshPhysicalMaterial({
    color: '#fff4fa', transparent: true, opacity: 0.66, roughness: 0.08, metalness: 0, envMap: studio.env, envMapIntensity: 0.5, clearcoat: 1, depthWrite: false,
  }))
  const floor = new THREE.Mesh(keep(new THREE.CircleGeometry(12, 96)), floorMat)
  floor.rotation.x = -Math.PI / 2
  floor.renderOrder = 1
  group.add(floor)
  const flat = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => {
    const m = new THREE.Mesh(keep(geo), mat)
    m.rotation.x = Math.PI / 2
    m.position.y = y
    group.add(m)
  }
  flat(new THREE.TorusGeometry(12, 0.09, 12, 128), studio.gold, 0)
  flat(new THREE.TorusGeometry(12.5, 0.2, 14, 128), studio.pearl, -0.28)

  // ---- tall slim arches behind the pieces ----
  const arches = [7.2, 9.4, 11.8].map((r, k) => {
    const m = new THREE.Mesh(keep(new THREE.TorusGeometry(r, 0.11 + k * 0.035, 14, 120)), k === 0 ? studio.gold : studio.pearl)
    m.position.set(0, Y + 0.6, -6 - k * 3.4)
    group.add(m)
    return m
  })

  // ---- the pieces, and their mirror image under the floor ----
  const mirror = new THREE.Group()
  mirror.scale.y = -1
  group.add(mirror)
  const shadowMat = (() => {
    const m = keep(new THREE.MeshBasicMaterial({ map: studio.dot, color: '#6b2f7a', transparent: true, opacity: 0.4, depthWrite: false }))
    return m
  })()
  const n = o.pieces.length
  const items = o.pieces.map((piece, k) => {
    const map = studio.art(piece, k + 2)
    const real = studio.framed(map)
    const twin = studio.framed(map, false)
    const shadow = new THREE.Mesh(studio.plane, shadowMat)
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = 0.02
    shadow.renderOrder = 2
    real.pic.userData.piece = k
    group.add(real.g, shadow)
    mirror.add(twin.g)
    return { ...real, twin, shadow, hover: 0 }
  })
  const pics = items.map((i) => i.pic)

  const motes = studio.motes(o.mobile ? 40 : 90, 30, 14, 20)
  motes.position.y = 6
  group.add(motes)

  let view = { d: 15, h: 5, look: 3 }
  let tan = 0.34, aspect = 1.7
  let turn = 0, zoom = 0
  const state = { cur: 0, open: false }
  const from = new THREE.Vector3(), to = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0)
  const euler = new THREE.Euler()

  return {
    group,
    pics,
    state,
    layout(a: number, tn: number) {
      aspect = a
      tan = tn
      const halfW = a < 0.95 ? 3.3 : 0 // phones: the piece fills most of the width
      const d = Math.max(halfW / (tn * a), a < 0.95 ? 13 : 14.6)
      view = { d, h: Y + (a < 0.95 ? 2.2 : 1.9), look: Y + (a < 0.95 ? 0.1 : 0.3) }
      return view
    },
    update(t: number, dt: number, hovered: number, mx: number, my: number) {
      const k = o.reduced ? 1 : 1 - Math.exp(-dt * 5)
      turn += (state.cur - turn) * k
      zoom += ((state.open ? 1 : 0) - zoom) * k
      const cam = to.set(0, view.h, view.d).clone()
      items.forEach((it, i) => {
        // shortest way round, so the wall never ends
        let off = ((((i - turn) % n) + n) % n)
        if (off > n / 2) off -= n
        const near = Math.max(0, 1 - Math.abs(off))
        const edge = Math.min(1, Math.max(0, (n / 2 - Math.abs(off)) * 1.6)) // fades out where the wall wraps
        it.hover += ((hovered === i ? 1 : 0) - it.hover) * k
        const a = off * STEP
        from.set(Math.sin(a) * R, Y, R - Math.cos(a) * R - 1.4 + near * 1.6 + it.hover * 0.5)
        if (!o.reduced) from.y += Math.sin(t * 0.7 + i * 1.4) * 0.07
        const others = zoom * (1 - near)
        from.z -= others * 5
        let s = SIZE * (0.78 + near * 0.22 + it.hover * 0.03) * edge
        euler.set(0, -a * 1.05 + (near ? mx * 0.25 * near : 0), 0)
        q0.setFromEuler(euler)
        if (near > 0 && zoom > 0.001) {
          // bring it up to the glass: centred on the view line, facing the camera
          const e = zoom * near
          const big = SIZE * 1.12
          const dist = big / (2 * tan * Math.min(0.66, aspect * 0.86))
          to.set(0, view.look, 0).sub(cam).normalize().multiplyScalar(dist).add(cam)
          m4.lookAt(cam, to, up)
          q1.setFromRotationMatrix(m4)
          q1.multiply(new THREE.Quaternion().setFromEuler(euler.set(my * 0.22, mx * 0.3, 0)))
          from.lerp(to, e)
          q0.slerp(q1, e)
          s += (big / 1.1 - s) * e
        }
        it.g.position.copy(from)
        it.g.quaternion.copy(q0)
        it.g.scale.setScalar(Math.max(0.0001, s))
        it.g.visible = edge > 0.01
        it.mat.color.setScalar(1 - others * 0.25)
        it.twin.g.position.copy(from)
        it.twin.g.quaternion.copy(q0)
        it.twin.g.scale.copy(it.g.scale)
        it.twin.g.visible = it.g.visible && zoom * near < 0.05
        it.shadow.position.set(from.x, 0.02, from.z)
        it.shadow.rotation.z = euler.y
        it.shadow.scale.set(s * 1.3, s * 0.42, 1)
        it.shadow.visible = it.twin.g.visible
      })
      arches.forEach((m, i) => { m.rotation.z = o.reduced ? 0 : t * 0.03 * (i % 2 ? -1 : 1) })
    },
  }
}
