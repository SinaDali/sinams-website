// The 3D sky: one floating island per section, cloud banks in between that work as portals.
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Piece } from '@/lib/gallery'

export const WORLD_COUNT = 8

// sky top, sky bottom (also the fog), accent
const SKIES: [string, string, string][] = [
  ['#7cc0ff', '#ffd9c7', '#ff8fab'], // home: dawn
  ['#4fa8ff', '#dff1ff', '#4ea8ff'], // about: clear morning
  ['#9d8cff', '#ffe1f0', '#9b7bff'], // journey: lavender
  ['#39c6c0', '#e3fff6', '#2ec4b6'], // zax: mint
  ['#ffae5c', '#fff0d2', '#ffb347'], // work: golden afternoon
  ['#ff8fcf', '#fff0f8', '#ff6fb5'], // collection: candy
  ['#55c8ff', '#effbff', '#3ec7ff'], // services: high sky
  ['#ff8a65', '#ffe2bd', '#ff7a59'], // contact: sunset
]

type Opts = {
  canvas: HTMLCanvasElement
  mobile: boolean
  reduced: boolean
  sides: number[] // per world: 0 = card on the left, 1 = card on the right
  fontFamily: string
  journey: string[]
  jobs: string[]
  allies: string[]
  collection: Piece[]
  straykin: Piece
  onReady: () => void
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
function rng(seed: number) {
  let s = seed >>> 0
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function createSky(o: Opts) {
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, powerPreference: 'high-performance' })
  let pr = Math.min(window.devicePixelRatio, o.mobile ? 1.5 : 1.75)
  renderer.setPixelRatio(pr)
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.toneMapping = THREE.NoToneMapping

  const scene = new THREE.Scene()
  const fogColor = new THREE.Color(SKIES[0][1])
  scene.fog = new THREE.Fog(fogColor, 45, 190)
  const camera = new THREE.PerspectiveCamera(o.mobile ? 50 : 38, window.innerWidth / window.innerHeight, 0.1, 900)

  const trash: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => { trash.push(x); return x }
  const mats = new Map<string, THREE.MeshStandardMaterial>()
  const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const k = color + JSON.stringify(extra)
    if (!mats.has(k)) mats.set(k, keep(new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, flatShading: true, ...extra })))
    return mats.get(k)!
  }
  const mesh = (geo: THREE.BufferGeometry, color: string, extra?: Partial<THREE.MeshStandardMaterialParameters>) => new THREE.Mesh(keep(geo), mat(color, extra))

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight(0xcfe8ff, 0xc9a98a, 1.5)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.1)
  scene.add(sun, sun.target)

  // ---------- sky dome ----------
  const skyMat = keep(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(SKIES[0][0]) }, bottom: { value: new THREE.Color(SKIES[0][1]) }, sunDir: { value: new THREE.Vector3(0.4, 0.35, -0.85).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform vec3 sunDir; varying vec3 vD;
      void main(){
        float h = clamp(vD.y * .5 + .5, 0., 1.);
        vec3 c = mix(bottom, top, smoothstep(.38, .95, h));
        float s = max(dot(normalize(vD), sunDir), 0.);
        c += vec3(1., .95, .85) * (pow(s, 600.) * .9 + pow(s, 12.) * .18);
        gl_FragColor = vec4(c, 1.);
      }`,
  }))
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(600, 32, 16)), skyMat)
  scene.add(sky)

  // ---------- shared textures ----------
  const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    draw(c.getContext('2d')!)
    const t = keep(new THREE.CanvasTexture(c))
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  const cloudTex = canvasTex(256, 160, (x) => {
    const r = rng(7)
    for (let k = 0; k < 14; k++) {
      const cx = 50 + r() * 156, cy = 70 + r() * 40 - (Math.abs(cx - 128) < 50 ? 18 : 0), rad = 26 + r() * 34
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad)
      g.addColorStop(0, 'rgba(255,255,255,0.95)')
      g.addColorStop(0.6, 'rgba(255,255,255,0.6)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      x.fillStyle = g
      x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.fill()
    }
    const sh = x.createLinearGradient(0, 70, 0, 160)
    sh.addColorStop(0, 'rgba(255,255,255,0)')
    sh.addColorStop(1, 'rgba(190,205,230,0.55)')
    x.globalCompositeOperation = 'source-atop'
    x.fillStyle = sh
    x.fillRect(0, 0, 256, 160)
  })
  const cloudMat = keep(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: true }))
  const cloud = (x: number, y: number, z: number, s: number) => {
    const sp = new THREE.Sprite(cloudMat)
    sp.position.set(x, y, z)
    sp.scale.set(s, s * 0.62, 1)
    return sp
  }

  const label = (text: string, opts: { color?: string; bg?: string; size?: number; h?: number } = {}) => {
    const size = opts.size ?? 64
    const font = `700 ${size}px ${o.fontFamily}`
    const probe = document.createElement('canvas').getContext('2d')!
    probe.font = font
    const w = Math.ceil(probe.measureText(text).width) + size
    const hpx = Math.round(size * 1.6)
    const tex = canvasTex(w, hpx, (x) => {
      x.font = font
      if (opts.bg) {
        x.fillStyle = opts.bg
        const r = hpx / 2
        x.beginPath(); x.roundRect(2, 2, w - 4, hpx - 4, r); x.fill()
      }
      x.fillStyle = opts.color ?? '#1d2433'
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText(text, w / 2, hpx / 2 + size * 0.04)
    })
    const sp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: true })))
    const h = opts.h ?? 0.7
    sp.scale.set((h * w) / hpx, h, 1)
    return sp
  }

  // ---------- building blocks ----------
  const island = (r: number, seed: number, grass = '#7fd65a') => {
    const g = new THREE.Group()
    const rand = rng(seed)
    const top = mesh(new THREE.CylinderGeometry(r, r * 0.97, 0.6, 18, 1), grass)
    g.add(top)
    const lip = mesh(new THREE.CylinderGeometry(r * 0.985, r * 0.86, 0.8, 18, 1), '#d39a5f')
    lip.position.y = -0.7
    g.add(lip)
    let rock: THREE.BufferGeometry = new THREE.ConeGeometry(r * 0.86, r * 1.55, 18, 5)
    rock.rotateX(Math.PI)
    rock.deleteAttribute('normal')
    rock.deleteAttribute('uv')
    rock = mergeVertices(rock)
    const pos = rock.attributes.position as THREE.BufferAttribute
    const half = (r * 1.55) / 2
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      if (y < half - 0.01) {
        const k = 0.78 + rand() * 0.42
        pos.setXYZ(i, pos.getX(i) * k, y + (rand() - 0.5) * 0.5, pos.getZ(i) * k)
      }
    }
    rock.computeVertexNormals()
    const rm = mesh(rock, '#b07a58')
    rm.position.y = -1.1 - half
    g.add(rm)
    for (let k = 0; k < 3; k++) {
      const s = mesh(new THREE.IcosahedronGeometry(0.35 + rand() * 0.4, 0), '#a06e50')
      const a = rand() * 6.28
      s.position.set(Math.cos(a) * r * 0.75, -2.2 - rand() * r * 0.9, Math.sin(a) * r * 0.75)
      g.add(s)
    }
    return g
  }
  const tree = (x: number, z: number, s = 1, kind: 'round' | 'pine' = 'round', shade = 0) => {
    const g = new THREE.Group()
    const trunk = mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.1, 6), '#9c6b45')
    trunk.position.y = 0.85
    g.add(trunk)
    const greens = ['#4fbf5b', '#63cf63', '#3aa857', '#78d96a']
    if (kind === 'round') {
      ;[[0, 1.9, 0, 0.95], [0.5, 1.6, 0.2, 0.7], [-0.45, 1.65, -0.15, 0.7]].forEach(([a, b, c, d], k) => {
        const f = mesh(new THREE.IcosahedronGeometry(d, 0), greens[(k + shade) % 4])
        f.position.set(a, b, c)
        g.add(f)
      })
    } else {
      ;[0, 1, 2].forEach((k) => {
        const f = mesh(new THREE.ConeGeometry(0.95 - k * 0.22, 1.1, 7), greens[(k + shade) % 4])
        f.position.y = 1.5 + k * 0.6
        g.add(f)
      })
    }
    g.position.set(x, 0.3, z)
    g.scale.setScalar(s)
    return g
  }
  const flowers = (g: THREE.Group, r: number, seed: number, n = 14) => {
    const rand = rng(seed)
    const cols = ['#ff7eb6', '#ffd166', '#ffffff', '#b49cff', '#ff9f68']
    for (let k = 0; k < n; k++) {
      const a = rand() * 6.28, d = r * (0.3 + rand() * 0.6)
      const f = mesh(new THREE.IcosahedronGeometry(0.1 + rand() * 0.06, 0), cols[k % cols.length])
      f.position.set(Math.cos(a) * d, 0.38, Math.sin(a) * d)
      g.add(f)
    }
  }
  const bushes = (g: THREE.Group, r: number, seed: number, n = 5) => {
    const rand = rng(seed)
    for (let k = 0; k < n; k++) {
      const a = rand() * 6.28, d = r * (0.55 + rand() * 0.35)
      const b = mesh(new THREE.IcosahedronGeometry(0.35 + rand() * 0.3, 0), k % 2 ? '#56c25e' : '#6bd36a')
      b.position.set(Math.cos(a) * d, 0.45, Math.sin(a) * d)
      g.add(b)
    }
  }
  const frameMesh = (w: number, h: number, tex: THREE.Texture, border = '#fffaf2') => {
    const g = new THREE.Group()
    const back = mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.14), border)
    g.add(back)
    const pic = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), keep(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })))
    pic.position.z = 0.075
    const pic2 = pic.clone()
    pic2.position.z = -0.075
    pic2.rotation.y = Math.PI
    g.add(pic, pic2)
    return { g, pic }
  }
  const placeholder = (seed: number, title = '') => canvasTex(256, 256, (x) => {
    const pal = [['#ffd1e8', '#c9b6ff'], ['#c8f1ff', '#ffe3b3'], ['#d6ffe6', '#bcd7ff'], ['#ffe0cc', '#ffc2dd'], ['#e7dcff', '#c4f5ef'], ['#fff1b8', '#ffc9c9']][seed % 6]
    const g = x.createLinearGradient(0, 0, 256, 256)
    g.addColorStop(0, pal[0])
    g.addColorStop(1, pal[1])
    x.fillStyle = g
    x.fillRect(0, 0, 256, 256)
    x.fillStyle = 'rgba(255,255,255,.55)'
    x.beginPath(); x.moveTo(128, 78); x.lineTo(170, 128); x.lineTo(128, 178); x.lineTo(86, 128); x.closePath(); x.fill()
    if (title) {
      x.fillStyle = '#1d2433'
      x.font = `700 30px ${o.fontFamily}`
      x.textAlign = 'center'
      x.fillText(title, 128, 226)
    }
  })
  const loader = new THREE.TextureLoader()
  const pieceTex = (p: Piece, seed: number) => {
    const t: THREE.Texture = placeholder(seed, p.src ? '' : p.name)
    if (p.src) loader.load(p.src, (img) => { img.colorSpace = THREE.SRGBColorSpace; t.image = img.image; t.needsUpdate = true })
    return t
  }

  // ---------- the worlds ----------
  const P = (i: number) => new THREE.Vector3(0, i * 26, -i * 120)
  const worlds: THREE.Group[] = []
  const updaters: ((t: number) => void)[] = []
  const VIEW = [
    { d: 27, h: 5.5, look: 0.6 }, // home
    { d: 22, h: 5.5, look: 1.8 },
    { d: 27, h: 7, look: 2.4 },
    { d: 24, h: 6, look: 2.6 },
    { d: 31, h: 6.5, look: 2 },
    { d: 25, h: 5.5, look: 2.4 },
    { d: 30, h: 6.5, look: 3.4 },
    { d: 22, h: 5, look: 1.8 },
  ]

  const addWorld = (i: number, build: (g: THREE.Group) => void) => {
    const g = new THREE.Group()
    g.position.copy(P(i))
    build(g)
    // clouds around and under every island
    const rand = rng(100 + i)
    for (let k = 0; k < 12; k++) {
      const a = rand() * 6.28, d = 12 + rand() * 22
      const z = Math.sin(a) * d - 14
      if (z > 2) continue
      g.add(cloud(Math.cos(a) * d * 1.3, -7 - rand() * 8 + (k % 3 === 0 && z < -16 ? 10 : 0), z, 9 + rand() * 10))
    }
    worlds.push(g)
    scene.add(g)
  }

  // 0 · home: a portal that leads into the next world
  addWorld(0, (g) => {
    const isl = island(6.2, 11)
    g.add(isl)
    const arch = mesh(new THREE.TorusGeometry(2.3, 0.34, 10, 36, Math.PI), '#fff6ea')
    arch.position.set(0.4, 0.3, -0.6)
    isl.add(arch)
    ;[-2.3, 2.3].forEach((x) => { const f = mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), '#efe3d3'); f.position.set(0.4 + x, 0.45, -0.6); isl.add(f) })
    const portalMat = keep(new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide,
      uniforms: { t: { value: 0 }, a: { value: new THREE.Color('#8fd3ff') }, b: { value: new THREE.Color('#ffffff') } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float t; uniform vec3 a; uniform vec3 b; varying vec2 vUv;
        void main(){ vec2 q = (vUv - .5) * 2.; float r = length(q); float ang = atan(q.y, q.x);
          float s = sin(ang * 4. + r * 9. - t * 2.2) * .5 + .5;
          vec3 c = mix(a, b, s * (1. - r) + (1. - r) * .45);
          gl_FragColor = vec4(c, .93 * smoothstep(1., .9, r)); }`,
    }))
    const portal = new THREE.Mesh(keep(new THREE.CircleGeometry(2.05, 48, 0, Math.PI)), portalMat)
    portal.position.set(0.4, 0.3, -0.6)
    isl.add(portal)
    isl.add(tree(-3.6, 1.2, 1.1, 'round'), tree(3.7, -1.8, 1, 'pine', 1), tree(-2.4, -2.9, 0.8, 'pine', 2))
    bushes(isl, 6.2, 3)
    flowers(isl, 6.2, 4, 18)
    updaters.push((t) => { portalMat.uniforms.t.value = t })
  })

  // 1 · about: a big tree, and signposts to the jobs before Web3
  addWorld(1, (g) => {
    const isl = island(6, 21, '#86da5e')
    g.add(isl)
    isl.add(tree(-1.6, -0.6, 2.1, 'round', 1), tree(3.8, -2.2, 0.9, 'pine', 2))
    const post = mesh(new THREE.CylinderGeometry(0.11, 0.13, 4.4, 6), '#9c6b45')
    post.position.set(3, 2.4, 1.2)
    isl.add(post)
    const cols = ['#ffd166', '#ff9fb2', '#9ad8ff', '#b8f2a0', '#d4bfff']
    o.jobs.forEach((job, k) => {
      const dir = k % 2 ? -1 : 1
      const board = new THREE.Group()
      const font = `700 64px ${o.fontFamily}`
      const probe = document.createElement('canvas').getContext('2d')!
      probe.font = font
      const tw = Math.ceil(probe.measureText(job).width) + 64
      const bw = Math.max(1.6, (tw / 104) * 0.5)
      const b = mesh(new THREE.BoxGeometry(bw, 0.5, 0.1), cols[k % 5])
      b.position.x = dir * (bw / 2 + 0.1)
      board.add(b)
      const tip = mesh(new THREE.CylinderGeometry(0, 0.36, 0.1, 3), cols[k % 5])
      tip.rotation.set(Math.PI / 2, 0, dir * -Math.PI / 2)
      tip.position.x = dir * (bw + 0.22)
      board.add(tip)
      const tex = canvasTex(tw, 104, (x) => { x.font = font; x.fillStyle = '#1d2433'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(job, tw / 2, 56) })
      const txt = new THREE.Mesh(keep(new THREE.PlaneGeometry((tw / 104) * 0.5, 0.5)), keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })))
      txt.position.set(dir * (bw / 2 + 0.1), 0, 0.056)
      txt.scale.setScalar(0.82)
      board.add(txt)
      board.position.set(3, 4.1 - k * 0.62, 1.2)
      board.rotation.y = (k - 2) * 0.06 - 0.25
      isl.add(board)
    })
    bushes(isl, 6, 5)
    flowers(isl, 6, 6, 16)
  })

  // 2 · journey: stepping islands spiralling up, one per milestone
  addWorld(2, (g) => {
    const n = o.journey.length
    const steps: THREE.Group[] = []
    o.journey.forEach((when, k) => {
      const a = -1.15 + (k / (n - 1)) * 2.3
      const s = island(1.45, 40 + k, k === n - 1 ? '#ffd166' : '#8fdc6c')
      s.scale.setScalar(0.9)
      s.position.set(Math.sin(a) * 9.5, -2.6 + k * 1.45, -Math.cos(a) * 3.5 + 1)
      const pole = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5), '#f6efe4')
      pole.position.y = 1.4
      s.add(pole)
      const flag = label(when, { size: 52, h: 0.62, bg: '#ffffff', color: '#6a4dff' })
      flag.position.set(0, 2.85, 0)
      s.add(flag)
      g.add(s)
      steps.push(s)
    })
    for (let k = 0; k < n - 1; k++) {
      for (let j = 1; j < 4; j++) {
        const st = mesh(new THREE.IcosahedronGeometry(0.16, 0), '#f3e9dc')
        st.position.lerpVectors(steps[k].position, steps[k + 1].position, j / 4)
        st.position.y += 0.35
        g.add(st)
      }
    }
    updaters.push((t) => steps.forEach((s, k) => { s.position.y = -2.6 + k * 1.45 + Math.sin(t * 0.8 + k) * 0.12 }))
  })

  // 3 · ZAXweb3: home base with a tower, a flag and the houses around it
  addWorld(3, (g) => {
    const isl = island(6.4, 51, '#7fd98a')
    g.add(isl)
    const tower = mesh(new THREE.CylinderGeometry(1.15, 1.3, 4.2, 10), '#fff6ea')
    tower.position.set(0, 2.4, -0.8)
    isl.add(tower)
    const roof = mesh(new THREE.ConeGeometry(1.6, 1.8, 10), '#2ec4b6')
    roof.position.set(0, 5.4, -0.8)
    isl.add(roof)
    for (let k = 0; k < 3; k++) {
      const w = mesh(new THREE.BoxGeometry(0.34, 0.5, 0.1), '#2b5d63')
      const a = -0.5 + k * 0.5
      w.position.set(Math.sin(a) * 1.18, 1.4 + (k % 2) * 1.4, -0.8 + Math.cos(a) * 1.18)
      w.rotation.y = a
      isl.add(w)
    }
    const pole = mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5), '#f6efe4')
    pole.position.set(0, 7.3, -0.8)
    isl.add(pole)
    const flagTex = canvasTex(256, 150, (x) => {
      x.fillStyle = '#2ec4b6'
      x.fillRect(0, 0, 256, 150)
      x.fillStyle = '#ffffff'
      x.font = `800 52px ${o.fontFamily}`
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText('ZAXweb3', 128, 78)
    })
    const flagGeo = keep(new THREE.PlaneGeometry(2.2, 1.3, 14, 4))
    flagGeo.translate(1.1, 0, 0)
    const base = (flagGeo.attributes.position.array as Float32Array).slice()
    const flag = new THREE.Mesh(flagGeo, keep(new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8 })))
    flag.position.set(0.05, 7.75, -0.8)
    isl.add(flag)
    const houseCols = ['#ff9fb2', '#ffd166', '#9ad8ff', '#b8f2a0', '#d4bfff']
    for (let k = 0; k < 5; k++) {
      const a = 0.9 + k * 1.05
      const h = new THREE.Group()
      const body = mesh(new THREE.BoxGeometry(1, 0.8, 1), '#fffaf2')
      body.position.y = 0.7
      const top = mesh(new THREE.ConeGeometry(0.85, 0.7, 4), houseCols[k])
      top.position.y = 1.45
      top.rotation.y = Math.PI / 4
      h.add(body, top)
      h.position.set(Math.cos(a) * 4.2, 0, Math.sin(a) * 4.2)
      h.rotation.y = -a
      isl.add(h)
    }
    isl.add(tree(-4.3, -2.2, 0.9, 'pine', 1))
    flowers(isl, 6.4, 7, 14)
    updaters.push((t) => {
      const p = flagGeo.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3]
        p.setZ(i, Math.sin(x * 2.4 - t * 4) * 0.16 * (x / 2.2))
      }
      p.needsUpdate = true
    })
  })

  // 4 · work: StrayKin on an easel, OrbitalVerse floating above its own island
  addWorld(4, (g) => {
    const left = island(4.3, 61, '#ffd27a')
    left.position.x = -6.2
    g.add(left)
    const right = island(4.3, 62, '#8fdc6c')
    right.position.set(6.2, 0.6, -1)
    g.add(right)
    for (let k = 0; k < 9; k++) {
      const plank = mesh(new THREE.BoxGeometry(0.5, 0.1, 1.2), k % 2 ? '#b98352' : '#c99463')
      plank.position.set(-2.2 + k * 0.55, 0.25 + Math.sin((k / 8) * Math.PI) * -0.4 + k * 0.07, -0.5)
      g.add(plank)
    }
    const easel = new THREE.Group()
    ;[-0.7, 0.7].forEach((x) => { const leg = mesh(new THREE.BoxGeometry(0.12, 3.6, 0.12), '#9c6b45'); leg.position.set(x, 1.8, 0); leg.rotation.z = -x * 0.08; easel.add(leg) })
    const back = mesh(new THREE.BoxGeometry(0.12, 3.4, 0.12), '#9c6b45')
    back.position.set(0, 1.7, -0.7)
    back.rotation.x = -0.25
    easel.add(back)
    const { g: art } = frameMesh(2.4, 2.4, pieceTex(o.straykin, 1), '#fffaf2')
    art.position.set(0, 2.6, 0.12)
    art.rotation.x = -0.08
    easel.add(art)
    easel.position.set(0.3, 0.3, 0.4)
    easel.rotation.y = 0.25
    left.add(easel)
    left.add(tree(-2.6, -1.4, 0.8, 'round', 2))
    const l1 = label('StrayKin', { size: 56, h: 0.7, bg: '#ffffff', color: '#d9822b' })
    l1.position.set(0.3, 5.1, 0.4)
    left.add(l1)
    const planet = new THREE.Mesh(keep(new THREE.SphereGeometry(1.7, 40, 30)), keep(new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float t; varying vec3 vN; varying vec3 vP;
        void main(){ float b = sin(vP.y * 4. + sin(vP.x * 2. + t * .4) * 1.3) * .5 + .5;
          vec3 c = mix(vec3(.38, .55, 1.), vec3(.75, .93, 1.), b);
          float l = clamp(dot(vN, normalize(vec3(.4, .7, .6))), 0., 1.) * .5 + .6;
          float rim = pow(1. - abs(vN.z), 3.);
          gl_FragColor = vec4(c * l + rim * vec3(1.) * .35, 1.); }`,
    })))
    planet.position.set(0, 4.3, 0)
    right.add(planet)
    const ring = mesh(new THREE.TorusGeometry(2.7, 0.07, 6, 80), '#ffffff', { flatShading: false, emissive: '#ffffff', emissiveIntensity: 0.3 })
    ring.rotation.x = Math.PI / 2.3
    planet.add(ring)
    const moons = [0, 1, 2].map((k) => { const m = mesh(new THREE.IcosahedronGeometry(0.26, 1), ['#ffd166', '#ff9fb2', '#b8f2a0'][k]); right.add(m); return m })
    const l2 = label('OrbitalVerse', { size: 56, h: 0.7, bg: '#ffffff', color: '#3d6bff' })
    l2.position.set(0, 7.1, 0)
    right.add(l2)
    right.add(tree(2.4, 1.6, 0.75, 'pine', 1))
    flowers(left, 4.3, 8, 10)
    flowers(right, 4.3, 9, 10)
    updaters.push((t) => {
      ;(planet.material as THREE.ShaderMaterial).uniforms.t.value = t
      planet.rotation.y = t * 0.2
      planet.position.y = 4.3 + Math.sin(t * 0.9) * 0.2
      moons.forEach((m, k) => { const a = t * (0.6 + k * 0.15) + k * 2.1; m.position.set(Math.cos(a) * 3.1, planet.position.y + Math.sin(a * 1.3) * 0.6, Math.sin(a) * 3.1) })
    })
  })

  // 5 · collection: frames from Sina's wallet circling a gem
  addWorld(5, (g) => {
    const isl = island(5.4, 71, '#9be38a')
    g.add(isl)
    const ped = mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.2, 8), '#fff6ea')
    ped.position.y = 0.9
    isl.add(ped)
    const gem = mesh(new THREE.OctahedronGeometry(0.9, 0), '#ff7ec1', { roughness: 0.25, metalness: 0.2, emissive: '#ff5fae', emissiveIntensity: 0.25 })
    gem.position.y = 2.6
    isl.add(gem)
    const ring = new THREE.Group()
    ring.position.y = 3
    isl.add(ring)
    const n = o.collection.length
    o.collection.forEach((p, k) => {
      const { g: f } = frameMesh(1.7, 1.7, pieceTex(p, k + 2))
      const a = (k / n) * Math.PI * 2
      f.position.set(Math.sin(a) * 5.6, Math.sin(k * 1.7) * 0.4, Math.cos(a) * 5.6)
      f.rotation.y = a
      ring.add(f)
    })
    isl.add(tree(-3.4, -2.6, 0.8, 'round', 3))
    flowers(isl, 5.4, 10, 16)
    updaters.push((t) => {
      ring.rotation.y = t * 0.16
      gem.rotation.y = t * 0.8
      gem.position.y = 2.6 + Math.sin(t * 1.2) * 0.18
    })
  })

  // 6 · services: hot air balloons carrying the names of projects I've worked with
  addWorld(6, (g) => {
    const isl = island(5.2, 81, '#86da5e')
    g.add(isl)
    const dock = mesh(new THREE.BoxGeometry(2.6, 0.2, 1.2), '#c99463')
    dock.position.set(4.6, 0.3, 1.2)
    isl.add(dock)
    isl.add(tree(-2.2, -1.2, 1.2, 'round', 0), tree(1.6, -2.6, 0.9, 'pine', 2))
    const pairs = [['#ff6b6b', '#fff4e6'], ['#4ea8ff', '#ffffff'], ['#ffd166', '#ff8fab'], ['#7bd389', '#ffffff'], ['#b49cff', '#fff4e6'], ['#ff9f68', '#ffe3ef']]
    const spots = [[-5.5, 6.4, -5], [7.8, 4.4, -1], [1.5, 8.6, -6], [9.4, 8.4, -4], [-1.8, 3.6, 4.6], [5.2, 6.6, 3.4]]
    const balloons = o.allies.map((name, k) => {
      const [c1, c2] = pairs[k % pairs.length]
      const tex = canvasTex(256, 128, (x) => { for (let s = 0; s < 8; s++) { x.fillStyle = s % 2 ? c2 : c1; x.fillRect(s * 32, 0, 32, 128) } })
      const b = new THREE.Group()
      const env = new THREE.Mesh(keep(new THREE.SphereGeometry(1.25, 16, 12)), keep(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, flatShading: true })))
      env.scale.set(1, 1.18, 1)
      b.add(env)
      const basket = mesh(new THREE.BoxGeometry(0.6, 0.45, 0.6), '#b98352')
      basket.position.y = -2.15
      b.add(basket)
      ;[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
        const rope = mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 3), '#7a5a3a')
        rope.position.set(x * 0.38, -1.5, z * 0.38)
        rope.rotation.set(z * 0.25, 0, -x * 0.25)
        b.add(rope)
      })
      const l = label(name, { size: 48, h: 0.55, bg: '#ffffff', color: '#1d2433' })
      l.position.y = -2.85
      b.add(l)
      const [x, y, z] = spots[k % spots.length]
      b.position.set(x, y, z)
      g.add(b)
      return { b, y, ph: k * 1.3 }
    })
    flowers(isl, 5.2, 12, 14)
    updaters.push((t) => balloons.forEach((q) => { q.b.position.y = q.y + Math.sin(t * 0.6 + q.ph) * 0.35; q.b.rotation.y = Math.sin(t * 0.3 + q.ph) * 0.3 }))
  })

  // 7 · contact: a mailbox, and paper planes on their way to it
  addWorld(7, (g) => {
    const isl = island(5.4, 91, '#86da5e')
    g.add(isl)
    const post = mesh(new THREE.BoxGeometry(0.22, 1.7, 0.22), '#9c6b45')
    post.position.set(0.6, 1.1, 0.4)
    isl.add(post)
    const box = mesh(new THREE.BoxGeometry(1.1, 0.6, 1.6), '#ff7a59')
    box.position.set(0.6, 2.15, 0.4)
    isl.add(box)
    const lid = mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 14), '#ff7a59')
    lid.rotation.x = Math.PI / 2
    lid.position.set(0.6, 2.42, 0.4)
    isl.add(lid)
    const door = mesh(new THREE.CircleGeometry(0.42, 16), '#e0603f')
    door.position.set(0.6, 2.35, 1.21)
    isl.add(door)
    const flagPole = mesh(new THREE.BoxGeometry(0.07, 0.9, 0.07), '#fff6ea')
    flagPole.position.set(1.2, 2.6, 0.7)
    isl.add(flagPole)
    const flagBox = mesh(new THREE.BoxGeometry(0.05, 0.32, 0.45), '#ffd166')
    flagBox.position.set(1.22, 2.9, 0.9)
    isl.add(flagBox)
    isl.add(tree(-2.8, -1.4, 1.1, 'round', 1), tree(3.4, -2.4, 0.8, 'pine', 0))
    flowers(isl, 5.4, 13, 18)
    const planeGeo = new THREE.BufferGeometry()
    planeGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.9, -0.55, 0.05, -0.5, 0, -0.12, -0.5, 0, 0, 0.9, 0, -0.12, -0.5, 0.55, 0.05, -0.5], 3))
    planeGeo.computeVertexNormals()
    const planes = [0, 1, 2, 3, 4].map((k) => {
      const m = new THREE.Mesh(keep(planeGeo), keep(new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })))
      m.scale.setScalar(0.9)
      g.add(m)
      return { m, r: 6 + k * 1.1, h: 3 + (k % 3) * 1.4, sp: 0.35 + k * 0.05, ph: k * 1.25 }
    })
    updaters.push((t) => planes.forEach((q) => {
      const a = t * q.sp + q.ph
      const x = Math.cos(a) * q.r, z = Math.sin(a) * q.r * 0.7
      const y = q.h + Math.sin(a * 2) * 0.5
      const nx = Math.cos(a + 0.05) * q.r, nz = Math.sin(a + 0.05) * q.r * 0.7
      q.m.position.set(x, y, z)
      q.m.lookAt(g.position.x + nx, g.position.y + y + Math.cos(a * 2) * 0.05, g.position.z + nz)
      q.m.rotateZ(-0.35)
    }))
  })

  // cloud banks between worlds: the camera flies through them
  const banks: THREE.Group[] = []
  const zoom = o.mobile ? 1.55 : 1
  const camAt = (i: number) => P(i).add(new THREE.Vector3(0, VIEW[i].h * zoom, VIEW[i].d * zoom))
  for (let i = 0; i < WORLD_COUNT - 1; i++) {
    const b = new THREE.Group()
    const mid = camAt(i).lerp(camAt(i + 1), 0.5).add(new THREE.Vector3(0, 7, 0))
    b.position.copy(mid)
    const rand = rng(300 + i)
    const N = o.mobile ? 18 : 26
    for (let k = 0; k < N; k++) {
      b.add(cloud((rand() - 0.5) * 34, (rand() - 0.5) * 10, (rand() - 0.5) * 30, 10 + rand() * 14))
    }
    banks.push(b)
    scene.add(b)
  }

  // ---------- camera ----------
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), tmp = new THREE.Vector3()
  const lookAt = (i: number) => P(i).add(tmp.set(0, VIEW[i].look, 0))
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  const onMove = (e: PointerEvent) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5 }
  window.addEventListener('pointermove', onMove, { passive: true })
  const top = new THREE.Color(), bottom = new THREE.Color(), c2 = new THREE.Color()

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight)
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
  }

  let slow = 0
  const adapt = (dt: number) => {
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 50 && pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); slow = 0 }
  }

  // fonts must be ready before the labels are drawn, so the worlds are built lazily
  requestAnimationFrame(() => o.onReady())

  return {
    resize,
    /** s: continuous world index. Returns how much of the white veil to show (0..1) and its colour. */
    render(t: number, dt: number, s: number) {
      if (!Number.isFinite(dt) || dt < 0) dt = 0.016
      adapt(dt)
      const i = Math.min(WORLD_COUNT - 2, Math.max(0, Math.floor(s)))
      const f = clamp(s - i)
      const e = smooth(f)
      pos.copy(camAt(i)).lerp(camAt(i + 1), e)
      pos.y += Math.sin(Math.PI * f) * 7
      look.copy(lookAt(i)).lerp(lookAt(i + 1), e)
      look.y += Math.sin(Math.PI * f) * 5
      const k = o.reduced ? 1 : 1 - Math.exp(-dt * 3)
      mouse.sx += (mouse.x - mouse.sx) * k
      mouse.sy += (mouse.y - mouse.sy) * k
      if (!o.reduced) {
        pos.x += mouse.sx * 2.2 + Math.sin(t * 0.25) * 0.4
        pos.y += -mouse.sy * 1.2 + Math.sin(t * 0.4) * 0.15
      }
      camera.position.copy(pos)
      camera.lookAt(look)

      // put the island beside the text, never under it
      const w = window.innerWidth, h = window.innerHeight
      if (w > 900) {
        const side = lerp(o.sides[i], o.sides[i + 1] ?? o.sides[i], smooth(clamp((f - 0.35) / 0.3)))
        camera.setViewOffset(w * 1.42, h, side * w * 0.42, 0, w, h)
      } else {
        camera.setViewOffset(w, h * 1.5, 0, h * 0.5, w, h)
      }

      // the sky changes while you are inside the clouds
      const m = smooth(clamp((f - 0.3) / 0.4))
      top.set(SKIES[i][0]).lerp(c2.set(SKIES[i + 1][0]), m)
      bottom.set(SKIES[i][1]).lerp(c2.set(SKIES[i + 1][1]), m)
      skyMat.uniforms.top.value.copy(top)
      skyMat.uniforms.bottom.value.copy(bottom)
      ;(scene.fog as THREE.Fog).color.copy(bottom)
      hemi.color.copy(top).lerp(c2.set('#ffffff'), 0.55)
      sky.position.copy(camera.position)
      sun.position.copy(look).add(tmp.set(30, 45, 25))
      sun.target.position.copy(look)

      worlds.forEach((g, k) => {
        g.visible = Math.abs(s - k) < 0.995
        if (g.visible && !o.reduced) g.position.y = P(k).y + Math.sin(t * 0.5 + k) * 0.25
      })
      banks.forEach((b, k) => { b.visible = s > k - 0.2 && s < k + 1.2 })
      updaters.forEach((u) => u(t))
      renderer.render(scene, camera)
      const veil = o.reduced ? 0 : Math.pow(Math.sin(Math.PI * f), 4) * 0.72
      return { veil, tint: '#' + bottom.clone().lerp(c2.set('#ffffff'), 0.5).getHexString() }
    },
    dispose() {
      window.removeEventListener('pointermove', onMove)
      trash.forEach((d) => d.dispose())
      renderer.dispose()
    },
  }
}
