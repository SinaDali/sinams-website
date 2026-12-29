// Services: glossy balloons rising together, each carrying the name of a project Sina has worked with.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { createGrip } from './grip'
import { settle, type Keep, type Scene, type Studio } from './studio'

const GORES = 12
const COLORS: [string, string][] = [['#ff5a6e', '#fff3e8'], ['#2f7bff', '#e9f5ff'], ['#ffbf3a', '#ff7d5c'], ['#17b8a2', '#eafff8'], ['#8a63ff', '#ffd9ec'], ['#ff8a3d', '#fff1d6']]
// x, y, z, size
const SPOTS: [number, number, number, number][] = [[-3.55, 2.8, 0, 0.96], [0.1, 3.2, -2.6, 0.9], [3.5, 2.75, -0.6, 0.98], [-2.4, -2.2, 1.6, 0.92], [0.95, -1.2, 0.4, 0.92], [3.9, -2.55, 1, 0.86]]

/** A balloon envelope: round on top, drawn in to the mouth, puffed out between its seams. */
function envelope(mobile: boolean) {
  const g = new THREE.SphereGeometry(1, mobile ? 96 : 144, mobile ? 28 : 44)
  const p = g.attributes.position as THREE.BufferAttribute
  const uv = g.attributes.uv as THREE.BufferAttribute
  for (let k = 0; k < p.count; k++) {
    const down = 1 - uv.getY(k), th = uv.getX(k) * Math.PI * 2
    const a = down * Math.PI * 0.86
    const pinch = 1 - 0.34 * Math.pow(Math.max(0, down - 0.45) / 0.55, 1.4)
    const puff = 1 - 0.055 * Math.pow(Math.abs(Math.cos((th * GORES) / 2)), 6)
    const r = Math.sin(a) * 1.3 * pinch * puff
    p.setXYZ(k, Math.cos(th) * r, Math.cos(a) * 1.32 - Math.max(0, down - 0.5) * 0.7, Math.sin(th) * r)
  }
  g.computeVertexNormals()
  return g
}

export function createServices(studio: Studio, keep: Keep, o: { mobile: boolean; names: string[] }): Scene {
  const group = new THREE.Group()
  const skin = keep(envelope(o.mobile))
  const basketGeo = keep(new RoundedBoxGeometry(0.58, 0.44, 0.58, 3, 0.09))
  const lipGeo = keep(new THREE.TorusGeometry(0.33, 0.045, 10, 48))
  const ropeGeo = keep(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 5))

  const balloons = o.names.slice(0, SPOTS.length).map((name, k) => {
    const [c1, c2] = COLORS[k % COLORS.length]
    const c = document.createElement('canvas')
    c.width = GORES * 32
    c.height = 4
    const x = c.getContext('2d')!
    for (let s = 0; s < GORES; s++) { x.fillStyle = s % 2 ? c2 : c1; x.fillRect(s * 32, 0, 32, 4) }
    const map = keep(new THREE.CanvasTexture(c))
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = studio.aniso

    const g = new THREE.Group(), body = new THREE.Group()
    const lip = new THREE.Mesh(lipGeo, studio.gold)
    lip.rotation.x = Math.PI / 2
    lip.position.y = -1.55
    const basket = new THREE.Mesh(basketGeo, studio.pearl)
    basket.position.y = -2.38
    body.add(new THREE.Mesh(skin, studio.lacquer('#ffffff', map)), lip, basket)
    ;[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => {
      const rope = new THREE.Mesh(ropeGeo, studio.gold)
      rope.position.set(i * 0.24, -1.87, j * 0.24)
      body.add(rope)
    })
    const { g: plate } = studio.plaque(name, 0.8)
    plate.position.set(0, -3.06, 0.35)
    g.add(body, plate)
    group.add(g)
    const grip = createGrip(keep, g, [1.45, 2.1, 1.45], { y: -0.6, lean: 0.38 })
    return { g, body, plate, grip, spot: SPOTS[k] }
  })

  return {
    group,
    size: [5.7, 5.2],
    tilt: 0.02,
    grips: balloons.map((b) => b.grip),
    update({ t, dt, a, mx, my }) {
      balloons.forEach(({ g, body, plate, grip, spot: [x, y, z, s] }, k) => {
        const p = settle(a, k * 0.9)
        g.position.set(x + Math.sin(t * 0.21 + k * 2.1) * 0.12 + mx * (z + 2) * 0.12, y + 0.55 + Math.sin(t * 0.5 + k * 1.3) * 0.16 - (1 - p) * 11, z)
        g.scale.setScalar(s)
        g.rotation.z = Math.sin(t * 0.45 + k * 1.7) * 0.035 + mx * 0.08
        grip.step(dt)
        body.rotation.set(grip.x, t * 0.07 * (k % 2 ? -1 : 1) + k + grip.y, 0)
        plate.rotation.set(my * 0.15, mx * 0.45, 0)
      })
    },
  }
}
