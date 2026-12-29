// Solid 3D letters. Only the glyphs in "SINA DALI" and "ZAX" exist,
// drawn by hand on a 10-unit cap height in the same cut-corner style as Tektur.
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type Pts = [number, number][]
const W = 7.4, T = 2.2, C = 1.5, K = 2

const GLYPHS: Record<string, { w: number; path: Pts; hole?: Pts }> = {
  S: { w: W, path: [[0, 0], [W - C, 0], [W, C], [W, 6.1 - C], [W - C, 6.1], [T, 6.1], [T, 7.8], [W, 7.8], [W, 10], [C, 10], [0, 10 - C], [0, 3.9 + C], [C, 3.9], [W - T, 3.9], [W - T, 2.2], [0, 2.2]] },
  I: { w: 2.4, path: [[0, 0], [2.4, 0], [2.4, 10], [0, 10]] },
  N: { w: W, path: [[0, 0], [T, 0], [T, 5.9], [W - T - 0.3, 0], [W, 0], [W, 10], [W - T, 10], [W - T, 4.1], [T + 0.3, 10], [0, 10]] },
  A: { w: W, path: [[0, 0], [T, 0], [T, 2.6], [W - T, 2.6], [W - T, 0], [W, 0], [W, 10 - K], [W - K, 10], [K, 10], [0, 10 - K]], hole: [[T, 4.8], [W - T, 4.8], [W - T, 7.1], [W - T - 0.7, 7.8], [T + 0.7, 7.8], [T, 7.1]] },
  D: { w: W, path: [[0, 0], [W - K, 0], [W, K], [W, 10 - K], [W - K, 10], [0, 10]], hole: [[T, 2.2], [W - T - 0.7, 2.2], [W - T, 2.9], [W - T, 7.1], [W - T - 0.7, 7.8], [T, 7.8]] },
  L: { w: 6.6, path: [[0, 0], [6.6, 0], [6.6, 2.2], [T, 2.2], [T, 10], [0, 10]] },
  Z: { w: W, path: [[0, 0], [W, 0], [W, 2.2], [3.1, 2.2], [W, 7.4], [W, 10], [0, 10], [0, 7.8], [4.3, 7.8], [0, 2.6]] },
  X: { w: W, path: [[0, 0], [2.6, 0], [3.7, 2.9], [4.8, 0], [W, 0], [5.1, 5], [W, 10], [4.8, 10], [3.7, 7.1], [2.6, 10], [0, 10], [2.3, 5]] },
}
const GAP = 1.35

/** Letters centred on their own origin, `h` world units tall. */
export function buildWord(word: string, h: number, segments: number) {
  const k = h / 10
  let x = 0
  const letters = [...word].map((ch) => {
    const g = GLYPHS[ch]
    const shape = new THREE.Shape(g.path.map(([a, b]) => new THREE.Vector2(a, b)))
    if (g.hole) shape.holes.push(new THREE.Path(g.hole.map(([a, b]) => new THREE.Vector2(a, b))))
    const raw = new THREE.ExtrudeGeometry(shape, { depth: 2.4, bevelEnabled: true, bevelSize: 0.26, bevelThickness: 0.42, bevelSegments: segments, curveSegments: 1 })
    raw.translate(-g.w / 2, -5, -1.2)
    raw.scale(k, k, k)
    const geo = toCreasedNormals(raw, 0.7)
    if (geo !== raw) raw.dispose()
    const cx = (x + g.w / 2) * k
    x += g.w + GAP
    return { geo, x: cx }
  })
  const width = (x - GAP) * k
  letters.forEach((l) => { l.x -= width / 2 })
  return { letters, width }
}
