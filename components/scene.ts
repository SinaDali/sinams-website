// The 3D world: one golden chain running through eight stations, one per chapter.
import * as THREE from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export const STATIONS = 8
export const SPACING = 70
export const PALETTE = [
  { accent: '#e2b46a', fog: 0x0b0806 },
  { accent: '#f29a55', fog: 0x110906 },
  { accent: '#5fd0c4', fog: 0x041012 },
  { accent: '#a98bff', fog: 0x0a0716 },
  { accent: '#86c9ff', fog: 0x050b14 },
  { accent: '#ff8a4c', fog: 0x120705 },
  { accent: '#66e0a3', fog: 0x04100a },
  { accent: '#e8c27a', fog: 0x0c0906 },
]

type Opts = { canvas: HTMLCanvasElement; rtl: boolean; mobile: boolean; reduced: boolean; years: string[]; onReady: () => void }

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const xf = x - xi, yf = y - yi, zf = z - zi
  const u = smooth(xf), v = smooth(yf), w = smooth(zf)
  const l = (a: number, b: number, t: number) => a + (b - a) * t
  return l(
    l(l(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), l(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
    l(l(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), l(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v),
    w,
  )
}
const fbm = (x: number, y: number, z: number) => {
  let a = 0, f = 1, s = 0.5
  for (let i = 0; i < 5; i++) { a += s * noise(x * f, y * f, z * f); f *= 2.03; s *= 0.5 }
  return a
}

function glowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, inner)
  g.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.35)'))
  g.addColorStop(1, outer)
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

function yearTexture(text: string, color: string) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const x = c.getContext('2d')!
  x.clearRect(0, 0, 512, 256)
  x.fillStyle = color
  x.font = '400 150px "Instrument Serif", Georgia, serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(text, 256, 132)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function createScene(o: Opts) {
  const side = o.rtl ? -1 : 1
  let s = 0
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: !o.mobile, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, o.mobile ? 1.25 : 1.6))
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  const fogColor = new THREE.Color(PALETTE[0].fog)
  scene.background = fogColor.clone()
  scene.fog = new THREE.FogExp2(fogColor.getHex(), 0.017)
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 400)

  const pmrem = new THREE.PMREMGenerator(renderer)
  new HDRLoader().load('/env/sunset.hdr', (hdr) => {
    scene.environment = pmrem.fromEquirectangular(hdr).texture
    hdr.dispose()
    o.onReady()
  }, undefined, () => o.onReady())

  scene.add(new THREE.HemisphereLight(0x8a7a6a, 0x0a0806, 0.35))
  const key = new THREE.DirectionalLight(0xffe2b8, 1.6)
  key.position.set(-20 * side, 30, 20)
  scene.add(key)

  const Z = (i: number) => -i * SPACING
  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x }

  // ---------- the chain ----------
  const pts: THREE.Vector3[] = []
  for (let z = 40; z >= Z(STATIONS - 1) - 14; z -= 6) {
    pts.push(new THREE.Vector3(side * (7 + Math.sin(z * 0.035) * 3), Math.sin(z * 0.05) * 1.3 - 0.4, z))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  const LINK_STEP = 1.12
  const linkCount = Math.floor(curve.getLength() / LINK_STEP)
  const linkGeo = track(new THREE.TorusGeometry(0.42, 0.11, o.mobile ? 8 : 14, o.mobile ? 20 : 36))
  linkGeo.rotateY(Math.PI / 2)
  linkGeo.scale(1, 1, 1.55)
  const gold = track(new THREE.MeshPhysicalMaterial({ color: 0xd8a85a, metalness: 1, roughness: 0.26, clearcoat: 0.4, clearcoatRoughness: 0.2, envMapIntensity: 1.5 }))
  const chain = new THREE.InstancedMesh(linkGeo, gold, linkCount)
  const dummy = new THREE.Object3D()
  for (let i = 0; i < linkCount; i++) {
    const t = i / (linkCount - 1)
    const p = curve.getPointAt(t)
    const tan = curve.getTangentAt(t)
    dummy.position.copy(p)
    dummy.lookAt(p.clone().add(tan))
    dummy.rotateZ(i % 2 ? Math.PI / 2 : 0)
    dummy.updateMatrix()
    chain.setMatrixAt(i, dummy.matrix)
  }
  chain.count = 0
  chain.frustumCulled = false
  scene.add(chain)
  const zOfLink = (i: number) => curve.getPointAt(i / (linkCount - 1)).z

  // ---------- station pieces ----------
  const roots = Array.from({ length: STATIONS }, () => { const g = new THREE.Group(); scene.add(g); return g })
  const updaters: ((t: number, local: number[]) => void)[] = []
  const stationLights: THREE.PointLight[] = []
  PALETTE.forEach((p, i) => {
    const l = new THREE.PointLight(new THREE.Color(p.accent), 0, 46, 1.6)
    l.position.set(side * 8, 5, Z(i) - 2)
    scene.add(l)
    stationLights.push(l)
  })

  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x3a332e, roughness: 0.95, metalness: 0.02, envMapIntensity: 0.6 }))
  const rock = (r: number, seed: number) => {
    const g = mergeVertices(new THREE.IcosahedronGeometry(r, o.mobile ? 4 : 6))
    const pa = g.attributes.position as THREE.BufferAttribute
    const v = new THREE.Vector3()
    for (let k = 0; k < pa.count; k++) {
      v.fromBufferAttribute(pa, k).normalize()
      const n1 = fbm(v.x * 1.4 + seed, v.y * 1.4, v.z * 1.4 + seed)
      const n2 = fbm(v.x * 7 + seed, v.y * 7, v.z * 7)
      const d = r * (0.62 + n1 * 0.8 + n2 * 0.07 - Math.max(0, n1 - 0.62) * 0.9)
      pa.setXYZ(k, v.x * d, v.y * d * 0.85, v.z * d)
    }
    g.computeVertexNormals()
    track(g)
    return new THREE.Mesh(g, rockMat)
  }

  // 0 · start: one giant link and a soft halo
  {
    const g = track(new THREE.TorusGeometry(3.2, 0.62, 32, 96))
    g.scale(1, 1.5, 1)
    const big = new THREE.Mesh(g, gold)
    big.position.set(side * 7.5, 1.2, Z(0) - 10)
    roots[0].add(big)
    const halo = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: track(glowTexture('rgba(255,196,120,0.9)')), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 })))
    halo.scale.set(26, 26, 1)
    halo.position.set(side * 7.5, 1.2, Z(0) - 18)
    roots[0].add(halo)
    updaters.push((t) => { if (!o.reduced) { big.rotation.y = t * 0.18; big.rotation.z = Math.sin(t * 0.3) * 0.12 } })
  }

  // 1 · builder: rocks drifting while loose links forge themselves into place
  {
    const grp = new THREE.Group()
    grp.position.set(side * 8, 0, Z(1) - 4)
    roots[1].add(grp)
    const rocks: THREE.Mesh[] = []
    for (let k = 0; k < (o.mobile ? 5 : 8); k++) {
      const m = rock(0.8 + Math.random() * 1.6, k * 3.1)
      const a = (k / 8) * Math.PI * 2
      m.position.set(Math.cos(a) * 7, Math.sin(a) * 4 + 1, Math.sin(a * 1.7) * 3)
      m.rotation.set(Math.random() * 3, Math.random() * 3, 0)
      grp.add(m)
      rocks.push(m)
    }
    const loose = new THREE.InstancedMesh(linkGeo, gold, 9)
    loose.frustumCulled = false
    grp.add(loose)
    const seeds = Array.from({ length: 9 }, (_, k) => ({ a: (k / 9) * Math.PI * 2, r: 4 + (k % 3), y: (k % 4) - 1.5 }))
    updaters.push((t, local) => {
      const f = smooth(clamp(local[1] * 1.3))
      seeds.forEach((s, k) => {
        const a = s.a + (o.reduced ? 0 : t * 0.25)
        dummy.position.set(Math.cos(a) * s.r * (1 - f), s.y * (1 - f) + 0.2, Math.sin(a) * s.r * (1 - f) + (k - 4) * LINK_STEP * f)
        dummy.rotation.set(a * (1 - f), a * 2 * (1 - f), (k % 2 ? Math.PI / 2 : 0))
        dummy.updateMatrix()
        loose.setMatrixAt(k, dummy.matrix)
      })
      loose.instanceMatrix.needsUpdate = true
      if (!o.reduced) rocks.forEach((r, k) => { r.rotation.y += 0.0015 * (k % 3 + 1); r.position.y += Math.sin(t * 0.6 + k) * 0.002 })
    })
  }

  // 2 · since 2019: obsidian monoliths, one per milestone
  {
    const obsidian = track(new THREE.MeshPhysicalMaterial({ color: 0x0b0d10, roughness: 0.12, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 }))
    const slab = track(new THREE.BoxGeometry(2.4, 6.5, 0.5))
    o.years.forEach((y, k) => {
      const m = new THREE.Mesh(slab, obsidian)
      const zz = Z(2) - 4 - k * 4
      m.position.set(side * (1.5 + k * 4.4), 1.2 + (k % 2) * 0.9, zz)
      m.rotation.y = -side * 0.5
      roots[2].add(m)
      const label = new THREE.Mesh(track(new THREE.PlaneGeometry(2.4, 1.2)), track(new THREE.MeshBasicMaterial({ map: track(yearTexture(y, '#9df2e8')), transparent: true, toneMapped: false })))
      label.position.set(0, 1.4, 0.26)
      m.add(label)
      const edge = new THREE.Mesh(track(new THREE.PlaneGeometry(0.05, 6.5)), track(new THREE.MeshBasicMaterial({ color: 0x5fd0c4, toneMapped: false })))
      edge.position.set(1.21, 0, 0.26)
      m.add(edge)
    })
  }

  // 3 · ZAXweb3: a dark gate with a violet core
  {
    const ringMat = track(new THREE.MeshPhysicalMaterial({ color: 0x1a1724, metalness: 0.9, roughness: 0.32, envMapIntensity: 1.2 }))
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(5.4, 0.42, 24, 120)), ringMat)
    ring.position.set(side * 8, 1, Z(3) - 6)
    ring.rotation.y = -side * 0.45
    roots[3].add(ring)
    const coreMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 }, fade: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float t; uniform float fade; varying vec2 vUv;
        void main(){ vec2 p = vUv - .5; float r = length(p); float a = atan(p.y, p.x);
          float swirl = .5 + .5 * sin(a * 5. + r * 22. - t * 1.2);
          float core = smoothstep(.5, .0, r);
          vec3 c = mix(vec3(.35,.2,.9), vec3(.9,.6,1.), swirl * core);
          gl_FragColor = vec4(c * core * (.55 + .45 * swirl) * fade, core * fade); }`,
    }))
    const core = new THREE.Mesh(track(new THREE.CircleGeometry(5, 64)), coreMat)
    ring.add(core)
    updaters.push((t) => { coreMat.uniforms.t.value = o.reduced ? 0 : t; coreMat.uniforms.fade.value = clamp(1.4 - Math.abs(s - 3) * 1.4); if (!o.reduced) ring.rotation.z = t * 0.05 })
  }

  // 4 · the work: two glass crystals with living cores
  {
    const glass = track(new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.12, transmission: 1, thickness: 1.2, ior: 1.5, envMapIntensity: 1.6, clearcoat: 1 }))
    const crystalGeo = track(new THREE.OctahedronGeometry(2.1, 0))
    crystalGeo.scale(1, 1.7, 1)
    const cores = [0xff8a6a, 0x6fd6ff]
    const crystals = cores.map((c, k) => {
      const m = new THREE.Mesh(crystalGeo, glass)
      m.position.set(side * (5 + k * 6.5), 1 + k * 0.8, Z(4) - 2 - k * 6)
      roots[4].add(m)
      const coreMesh = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.32, 2)), track(new THREE.MeshBasicMaterial({ color: c, toneMapped: false })))
      m.add(coreMesh)
      const light = new THREE.PointLight(c, 18, 14, 2)
      m.add(light)
      return m
    })
    updaters.push((t) => { if (!o.reduced) crystals.forEach((m, k) => { m.rotation.y = t * (0.25 + k * 0.1); m.position.y = 1 + k * 0.8 + Math.sin(t * 0.7 + k) * 0.3 }) })
  }

  // 5 · 300+: a sphere of 300 small links, one per project
  {
    const N = 300
    const small = new THREE.InstancedMesh(linkGeo, gold, N)
    small.frustumCulled = false
    const grp = new THREE.Group()
    grp.position.set(side * 8, 1, Z(5) - 6)
    grp.add(small)
    roots[5].add(grp)
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let k = 0; k < N; k++) {
      const y = 1 - (k / (N - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const th = golden * k
      const p = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(5.6)
      dummy.position.copy(p)
      dummy.lookAt(0, 0, 0)
      dummy.rotateZ(k % 2 ? Math.PI / 2 : 0)
      dummy.scale.setScalar(0.55)
      dummy.updateMatrix()
      small.setMatrixAt(k, dummy.matrix)
    }
    dummy.scale.setScalar(1)
    const heart = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: track(glowTexture('rgba(255,140,80,0.9)')), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })))
    heart.scale.set(9, 9, 1)
    grp.add(heart)
    updaters.push((t) => { if (!o.reduced) { grp.rotation.y = t * 0.12; grp.rotation.x = Math.sin(t * 0.2) * 0.2 } })
  }

  // 6 · learn & live: a small stage under a spotlight, lights rising like ideas
  {
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(5, 5.4, 0.6, 64)), track(new THREE.MeshPhysicalMaterial({ color: 0x15171a, metalness: 0.7, roughness: 0.35 })))
    base.position.set(side * 8, -3.2, Z(6) - 6)
    roots[6].add(base)
    const beamMat = track(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { fade: { value: 1 } },
      vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform float fade; varying float vY; void main(){ float a = smoothstep(7., -7., vY) * .22 * fade; gl_FragColor = vec4(vec3(.55,1.,.78) * a, a); }',
    }))
    const beam = new THREE.Mesh(track(new THREE.ConeGeometry(5, 14, 48, 1, true)), beamMat)
    beam.position.set(side * 8, 3.8, Z(6) - 6)
    roots[6].add(beam)
    const M = o.mobile ? 40 : 90
    const orbs = new THREE.InstancedMesh(track(new THREE.SphereGeometry(0.09, 8, 8)), track(new THREE.MeshBasicMaterial({ color: 0xb9ffd8, toneMapped: false })), M)
    orbs.frustumCulled = false
    roots[6].add(orbs)
    const os = Array.from({ length: M }, () => ({ x: (Math.random() - 0.5) * 16, z: (Math.random() - 0.5) * 16, s: 0.4 + Math.random(), o: Math.random() * 14 }))
    updaters.push((t) => {
      beamMat.uniforms.fade.value = clamp(1.4 - Math.abs(s - 6) * 1.4)
      os.forEach((q, k) => {
        const y = -3 + ((q.o + (o.reduced ? 0 : t) * q.s * 0.8) % 14)
        dummy.position.set(side * 8 + q.x, y, Z(6) - 6 + q.z)
        dummy.scale.setScalar(0.6 + q.s * 0.7)
        dummy.rotation.set(0, 0, 0)
        dummy.updateMatrix()
        orbs.setMatrixAt(k, dummy.matrix)
      })
      orbs.instanceMatrix.needsUpdate = true
      dummy.scale.setScalar(1)
    })
  }

  // 7 · contact: the chain closes into a ring
  {
    const R = 5.2
    const n = Math.round((Math.PI * 2 * R) / LINK_STEP)
    const loop = new THREE.InstancedMesh(linkGeo, gold, n)
    loop.frustumCulled = false
    const grp = new THREE.Group()
    grp.position.set(side * 7.5, 1, Z(7) - 8)
    grp.add(loop)
    roots[7].add(grp)
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2
      const p = new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0)
      const tan = new THREE.Vector3(-Math.sin(a), Math.cos(a), 0)
      dummy.position.copy(p)
      dummy.lookAt(p.clone().add(tan))
      dummy.rotateZ(k % 2 ? Math.PI / 2 : 0)
      dummy.updateMatrix()
      loop.setMatrixAt(k, dummy.matrix)
    }
    const glow = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: track(glowTexture('rgba(255,210,140,0.8)')), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.7 })))
    glow.scale.set(20, 20, 1)
    glow.position.z = -4
    grp.add(glow)
    updaters.push((t, local) => {
      const f = smooth(clamp(local[7] * 1.6))
      loop.count = Math.max(1, Math.round(n * f))
      if (!o.reduced) grp.rotation.z = t * 0.06
    })
  }

  // ---------- floating dust ----------
  const DUST = o.mobile ? 1400 : 3600
  const dustGeo = track(new THREE.BufferGeometry())
  const dp = new Float32Array(DUST * 3)
  for (let k = 0; k < DUST; k++) {
    dp[k * 3] = (Math.random() - 0.3 * side) * 60
    dp[k * 3 + 1] = (Math.random() - 0.5) * 26
    dp[k * 3 + 2] = 40 - Math.random() * (SPACING * STATIONS + 40)
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  const dustMat = track(new THREE.PointsMaterial({ map: track(glowTexture('rgba(255,236,210,1)')), size: 0.22, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe3c2 }))
  const dust = new THREE.Points(dustGeo, dustMat)
  scene.add(dust)

  // ---------- post ----------
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.75, 0.6, 0.72)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: o.reduced ? 0 : 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform float grain; varying vec2 vUv;
      float r(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec2 d = (vUv - .5) * .0016;
        vec3 c = vec3(texture2D(tDiffuse, vUv + d).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d).b);
        float v = smoothstep(1.2, .3, length((vUv - .5) * vec2(1.3, 1.)));
        c *= mix(.45, 1., v);
        c += (r(vUv * 1000. + time) - .5) * .028 * grain;
        gl_FragColor = vec4(c, 1.);
      }`,
  })
  composer.addPass(grade)

  // ---------- camera along the stations ----------
  const camAt = (i: number) => new THREE.Vector3(-side * 3.5, 1.6, Z(i) + 15)
  const lookAt = (i: number) => new THREE.Vector3(side * 6.5, 0.6, Z(i) - 6)
  const pos = new THREE.Vector3(), look = new THREE.Vector3()
  const mouse = { x: 0, y: 0 }
  const onMove = (e: PointerEvent) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5 }
  window.addEventListener('pointermove', onMove, { passive: true })
  const accent = new THREE.Color(), fogTarget = new THREE.Color()

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight)
    composer.setSize(window.innerWidth, window.innerHeight)
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
  }

  const local = new Array(STATIONS).fill(0)
  return {
    resize,
    /** station: float 0..7, locals: per-chapter progress 0..1, intro: 0..1 */
    render(t: number, station: number, locals: number[], intro: number) {
      s = station
      locals.forEach((v, k) => (local[k] = v))
      const i = Math.min(STATIONS - 2, Math.floor(s))
      const f = smooth(clamp(s - i))
      pos.lerpVectors(camAt(i), camAt(i + 1), f)
      look.lerpVectors(lookAt(i), lookAt(i + 1), f)
      if (s >= STATIONS - 1) { pos.copy(camAt(STATIONS - 1)); look.copy(lookAt(STATIONS - 1)) }
      const swing = Math.sin(Math.PI * f) // mid-flight
      pos.x += side * swing * 3 + mouse.x * 1.6
      pos.y += swing * 1.2 - mouse.y * 1 + (o.reduced ? 0 : Math.sin(t * 0.5) * 0.12)
      pos.z += (1 - intro) * 22
      camera.position.copy(pos)
      camera.lookAt(look)
      camera.rotateZ(-side * swing * 0.04)
      const w = window.innerWidth, h = window.innerHeight
      if (w > 900) camera.setViewOffset(w * 1.22, h, o.rtl ? w * 0.22 : 0, 0, w, h)
      else camera.setViewOffset(w, h * 1.3, 0, 0, w, h)

      // chain is forged as you travel
      const frontZ = camera.position.z - 70
      let lo = 0, hi = linkCount
      while (lo < hi) { const mid = (lo + hi) >> 1; if (zOfLink(mid) > frontZ) lo = mid + 1; else hi = mid }
      chain.count = Math.min(linkCount, lo)

      // light and colour follow the chapter
      const a = PALETTE[i], b = PALETTE[Math.min(STATIONS - 1, i + 1)]
      accent.set(a.accent).lerp(tmpColor(b.accent), f)
      fogTarget.setHex(a.fog).lerp(tmpColor2(b.fog), f)
      ;(scene.fog as THREE.FogExp2).color.copy(fogTarget)
      ;(scene.background as THREE.Color).copy(fogTarget)
      stationLights.forEach((l, k) => { l.intensity = 120 * Math.max(0, 1 - Math.abs(s - k) * 0.8) })
      roots.forEach((g, k) => { g.visible = Math.abs(s - k) < 1.35 })
      dustMat.color.copy(accent).lerp(WHITE, 0.6)

      updaters.forEach((u) => u(t, local))
      grade.uniforms.time.value = t
      composer.render()
      return accent.getHexString()
    },
    dispose() {
      window.removeEventListener('pointermove', onMove)
      disposables.forEach((d) => d.dispose())
      composer.dispose()
      renderer.dispose()
      pmrem.dispose()
    },
  }
}

const _c1 = new THREE.Color(), _c2 = new THREE.Color()
const WHITE = new THREE.Color(1, 1, 1)
const tmpColor = (hex: string) => _c1.set(hex)
const tmpColor2 = (hex: number) => _c2.setHex(hex)
