// About: "no map and no mentor", so a compass. Its needle follows the pointer,
// and the jobs that came before Web3 float around it. Turn it by hand to read the engraving on its back.
import * as THREE from 'three'
import { createGrip } from './grip'
import { settle, type Keep, type Scene, type Studio } from './studio'

const R = 3.5
const SPOTS: [number, number, number][] = [[-3.6, 3.2, 1], [3.1, 3.1, 1.2], [-3.7, -1.7, 1.6], [3.7, -1.5, 1.9], [-0.2, -4, 2.2]]

function dial() {
  const S = 1024, c = document.createElement('canvas')
  c.width = c.height = S
  const x = c.getContext('2d')!
  const bg = x.createRadialGradient(S * 0.4, S * 0.34, 0, S / 2, S / 2, S / 2)
  bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.62, '#e3f0ff'); bg.addColorStop(1, '#a9cdff')
  x.fillStyle = bg
  x.fillRect(0, 0, S, S)
  x.translate(S / 2, S / 2)
  for (let k = 0; k < 120; k++) {
    const big = k % 10 === 0
    x.save(); x.rotate((k / 120) * Math.PI * 2)
    x.fillStyle = big ? '#17348f' : 'rgba(23,52,143,.45)'
    x.fillRect(big ? -4 : -1.5, -S * 0.465, big ? 8 : 3, big ? 42 : 22)
    x.restore()
  }
  x.strokeStyle = 'rgba(23,52,143,.3)'
  x.lineWidth = 3
  ;[0.4, 0.2].forEach((r) => { x.beginPath(); x.arc(0, 0, S * r, 0, 7); x.stroke() })
  // wind rose: every point has a light and a dark half
  const star = (len: number, wide: number, turn: number, dark: string, light: string) => {
    for (let k = 0; k < 4; k++) {
      x.save(); x.rotate(turn + (k * Math.PI) / 2)
      ;[[-1, light], [1, dark]].forEach(([s, col]) => {
        x.fillStyle = col as string
        x.beginPath(); x.moveTo(0, 0); x.lineTo((s as number) * wide, -wide); x.lineTo(0, -len); x.fill()
      })
      x.restore()
    }
  }
  star(S * 0.26, S * 0.05, Math.PI / 4, '#ff9d7a', '#ffd2b8')
  star(S * 0.385, S * 0.062, 0, '#2a55e0', '#9cc6ff')
  return c
}

/** The engraving on the back: a ring of words around a star. */
function engraving() {
  const S = 768, c = document.createElement('canvas')
  c.width = c.height = S
  const x = c.getContext('2d')!
  const bg = x.createRadialGradient(S * 0.4, S * 0.34, 0, S / 2, S / 2, S / 2)
  bg.addColorStop(0, '#fffaf4'); bg.addColorStop(0.7, '#ffe9dc'); bg.addColorStop(1, '#f6c4b4')
  x.fillStyle = bg
  x.fillRect(0, 0, S, S)
  x.translate(S / 2, S / 2)
  x.strokeStyle = x.fillStyle = '#a8480a'
  x.lineWidth = 4
  ;[0.46, 0.33].forEach((r) => { x.beginPath(); x.arc(0, 0, S * r, 0, 7); x.stroke() })
  x.font = `700 ${S * 0.066}px Tektur`
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  const words = 'SINA DALI ✦ BUILD FOREVER ✦ '
  ;[...words].forEach((ch, k) => {
    x.save(); x.rotate((k / words.length) * Math.PI * 2 - 0.95); x.fillText(ch, 0, -S * 0.395); x.restore()
  })
  x.font = `700 ${S * 0.17}px Tektur`
  x.fillText('2019', 0, S * 0.01)
  return c
}

/** Half of a needle: a long four-sided blade along +y. */
function blade(len: number, w: number, d: number) {
  const g = new THREE.BufferGeometry()
  const tip = [0, len, 0], l = [-w, 0, 0], r = [w, 0, 0], f = [0, 0, d], b = [0, 0, -d]
  g.setAttribute('position', new THREE.Float32BufferAttribute([l, f, tip, f, r, tip, r, b, tip, b, l, tip].flat(), 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(24).fill(0), 2))
  g.computeVertexNormals()
  return g
}

export function createAbout(studio: Studio, keep: Keep, jobs: string[]): Scene {
  const group = new THREE.Group()
  const body = new THREE.Group()
  group.add(body)

  const map = keep(new THREE.CanvasTexture(dial()))
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = studio.aniso
  const face = new THREE.CircleGeometry(R, 96)
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, z: number) => {
    const m = new THREE.Mesh(keep(geo), mat)
    m.position.z = z
    body.add(m)
    return m
  }
  add(face, keep(new THREE.MeshBasicMaterial({ map, toneMapped: false })), 0)
  add(face, studio.gloss, 0.62)
  add(new THREE.TorusGeometry(R + 0.12, 0.3, 24, 128), studio.pearl, 0.1)
  add(new THREE.TorusGeometry(R - 0.02, 0.09, 16, 128), studio.gold, 0.36)
  add(new THREE.TorusGeometry(R + 0.42, 0.07, 16, 128), studio.gold, 0.1)
  const back = add(new THREE.CylinderGeometry(R + 0.1, R - 0.5, 0.5, 96), studio.pearl, -0.27)
  back.rotation.x = Math.PI / 2
  const etched = keep(new THREE.CanvasTexture(engraving()))
  etched.colorSpace = THREE.SRGBColorSpace
  etched.anisotropy = studio.aniso
  add(new THREE.CircleGeometry(R - 0.62, 64), keep(new THREE.MeshBasicMaterial({ map: etched, toneMapped: false })), -0.53).rotation.y = Math.PI
  // crown and loop on top, like a pocket compass
  const crown = add(new THREE.CylinderGeometry(0.3, 0.36, 0.5, 32), studio.gold, 0.05)
  crown.position.y = R + 0.72
  const loop = add(new THREE.TorusGeometry(0.5, 0.09, 16, 48), studio.gold, 0.05)
  loop.position.y = R + 1.36

  const needle = new THREE.Group()
  needle.position.z = 0.42
  const north = new THREE.Mesh(keep(blade(R * 0.8, 0.3, 0.13)), studio.lacquer('#ff4f66'))
  const south = new THREE.Mesh(keep(blade(R * 0.8, 0.3, 0.13)), studio.chrome)
  south.rotation.z = Math.PI
  const cap = new THREE.Mesh(keep(new THREE.SphereGeometry(0.27, 32, 24)), studio.gold)
  cap.scale.z = 0.6
  needle.add(north, south, cap)
  body.add(needle)

  const plates = jobs.map((job, k) => {
    const { g } = studio.plaque(job, 0.86)
    group.add(g)
    return { g, at: SPOTS[k % SPOTS.length] }
  })

  const grip = createGrip(keep, group, [R + 0.5, R + 0.5, 1.2], { home: true })

  let angle = 2.5, speed = 0
  return {
    group,
    size: [5.5, 5.1],
    tilt: 0.06,
    grips: [grip],
    update({ t, dt, a, mx, my, at }) {
      const s = settle(a)
      grip.step(dt)
      body.scale.setScalar(0.7 + s * 0.3)
      body.rotation.set(-0.16 + my * 0.3 + grip.x, -0.24 + grip.y + mx * 0.5 + (1 - s) * 1.4 + Math.sin(t * 0.35) * 0.06, 0.05)
      // a real needle: it overshoots, swings back and settles
      const goal = at ? Math.atan2(-at.x, at.y) : Math.sin(t * 0.32) * 0.75 + Math.sin(t * 0.83) * 0.2
      const gap = Math.atan2(Math.sin(goal - angle), Math.cos(goal - angle))
      speed += (gap * 16 - speed * 2.4) * dt
      angle += speed * dt
      needle.rotation.z = angle
      plates.forEach(({ g, at: [x, y, z] }, k) => {
        const p = settle(a, k + 2)
        g.position.set(x * (0.4 + p * 0.6), y + Math.sin(t * 0.6 + k * 1.7) * 0.14 - (1 - p) * 4, z)
        g.rotation.set(my * 0.2, -x * 0.05 + mx * 0.4, Math.sin(t * 0.4 + k * 2) * 0.03)
        g.scale.setScalar(Math.max(0.001, p))
      })
    },
  }
}
