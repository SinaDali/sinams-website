// The 3D world: a living blockchain running through eight stations, one per chapter.
import * as THREE from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

export const STATIONS = 8
export const SPACING = 70
export const PALETTE = [
  { accent: '#ffb547', fog: 0x07080c },
  { accent: '#38e1ff', fog: 0x04090f },
  { accent: '#7dffb2', fog: 0x040c08 },
  { accent: '#a98bff', fog: 0x08061a },
  { accent: '#ff6bd6', fog: 0x10050f },
  { accent: '#ffcc4d', fog: 0x0f0a03 },
  { accent: '#4dffd2', fog: 0x03100d },
  { accent: '#ffb547', fog: 0x0a0805 },
]

type Opts = { canvas: HTMLCanvasElement; rtl: boolean; mobile: boolean; reduced: boolean; years: string[]; onReady: () => void }

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))

function glowTexture(r = 255, g = 255, b = 255) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, `rgba(${r},${g},${b},1)`)
  gr.addColorStop(0.3, `rgba(${r},${g},${b},0.35)`)
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`)
  x.fillStyle = gr
  x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

function canvasTexture(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// A glass block with glowing edges. Works for single meshes and instanced ones.
function blockMaterial(color: string, instanced: boolean) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uFog: { value: new THREE.Color(0x000000) },
      uDensity: { value: 0.017 },
      uTime: { value: 0 },
    },
    vertexShader: `
      ${instanced ? 'attribute float aGlow;' : 'uniform float aGlowU;'}
      varying vec3 vPos; varying vec3 vN; varying float vDepth; varying float vGlow;
      void main(){
        vPos = position;
        mat4 m = ${instanced ? 'modelMatrix * instanceMatrix' : 'modelMatrix'};
        vec4 wp = m * vec4(position, 1.);
        vec4 mv = viewMatrix * wp;
        vN = normalize(mat3(viewMatrix) * mat3(m) * normal);
        vDepth = -mv.z;
        vGlow = ${instanced ? 'aGlow' : '1.'};
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform vec3 uFog; uniform float uDensity; uniform float uTime;
      varying vec3 vPos; varying vec3 vN; varying float vDepth; varying float vGlow;
      void main(){
        vec3 a = abs(vPos) * 2.;
        float ex = smoothstep(.86, .97, a.x), ey = smoothstep(.86, .97, a.y), ez = smoothstep(.86, .97, a.z);
        float edge = max(max(ex * ey, ey * ez), ex * ez);
        vec3 g = abs(fract(vPos * 5. + .5) - .5);
        float grid = smoothstep(.47, .5, max(max(g.x, g.y), g.z)) * .25;
        float fres = pow(1. - abs(vN.z), 2.2);
        float scan = .5 + .5 * sin(vPos.y * 18. - uTime * 2.);
        vec3 col = vec3(.015, .02, .03) + uColor * (edge * 2.4 + fres * .45 + grid * scan * .5) * (.35 + .65 * vGlow);
        float alpha = clamp(.55 + edge + fres * .4, 0., 1.);
        float f = 1. - exp(-uDensity * uDensity * vDepth * vDepth);
        col = mix(col, uFog, f);
        gl_FragColor = vec4(col, alpha * (1. - f * .6));
      }`,
  })
}

function pixelCritter(seed: number, bg: string, fg: string) {
  let s = seed
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  return canvasTexture(256, 320, (x) => {
    x.fillStyle = '#0b0b10'
    x.fillRect(0, 0, 256, 320)
    x.fillStyle = bg
    x.fillRect(12, 12, 232, 232)
    const N = 10, cell = 18, ox = 128 - (N * cell) / 2, oy = 128 - (N * cell) / 2
    for (let j = 0; j < N; j++) for (let i = 0; i < N / 2; i++) {
      const edge = j < 1 || j > N - 2
      if (rnd() > (edge ? 0.8 : 0.42)) {
        x.fillStyle = rnd() > 0.85 ? '#ffffff' : fg
        x.fillRect(ox + i * cell, oy + j * cell, cell, cell)
        x.fillRect(ox + (N - 1 - i) * cell, oy + j * cell, cell, cell)
      }
    }
    x.fillStyle = '#0b0b10'
    x.fillRect(ox + 3 * cell, oy + 4 * cell, cell, cell)
    x.fillRect(ox + 6 * cell, oy + 4 * cell, cell, cell)
    x.fillStyle = '#e9e9f2'
    x.font = '600 26px Tektur, monospace'
    x.fillText(`#${String(seed % 9999).padStart(4, '0')}`, 20, 292)
  })
}

export function createScene(o: Opts) {
  const side = o.rtl ? -1 : 1
  let s = 0
  const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: !o.mobile, powerPreference: 'high-performance' })
  let pr = Math.min(window.devicePixelRatio, o.mobile ? 1.25 : 1.5)
  renderer.setPixelRatio(pr)
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new THREE.Scene()
  const fogColor = new THREE.Color(PALETTE[0].fog)
  scene.background = fogColor.clone()
  scene.fog = new THREE.FogExp2(fogColor.getHex(), 0.017)
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 300)

  const pmrem = new THREE.PMREMGenerator(renderer)
  new HDRLoader().load('/env/sunset.hdr', (hdr) => {
    scene.environment = pmrem.fromEquirectangular(hdr).texture
    hdr.dispose()
    o.onReady()
  }, undefined, () => o.onReady())

  scene.add(new THREE.HemisphereLight(0x9aa6c8, 0x0a0806, 0.5))
  const key = new THREE.DirectionalLight(0xfff0dc, 1.8)
  key.position.set(-20 * side, 30, 20)
  scene.add(key)
  const accentLight = new THREE.PointLight(0xffffff, 90, 50, 1.6)
  scene.add(accentLight)

  const Z = (i: number) => -i * SPACING
  const disposables: { dispose: () => void }[] = []
  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x }
  const shaderMats: THREE.ShaderMaterial[] = []
  const bmat = (color: string, inst: boolean) => { const m = track(blockMaterial(color, inst)); shaderMats.push(m); return m }
  const dummy = new THREE.Object3D()

  // ---------- the blockchain ----------
  const pts: THREE.Vector3[] = []
  for (let z = 40; z >= Z(STATIONS - 1) - 14; z -= 6) {
    pts.push(new THREE.Vector3(side * (7 + Math.sin(z * 0.03) * 3), Math.sin(z * 0.045) * 1.2 - 0.6, z))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  const STEP = 2.6
  const blockCount = Math.floor(curve.getLength() / STEP)
  const unit = track(new THREE.BoxGeometry(1, 1, 1))
  const chainMat = bmat('#ffb547', true)
  const chain = new THREE.InstancedMesh(unit, chainMat, blockCount)
  const glow = new Float32Array(blockCount)
  const glowAttr = new THREE.InstancedBufferAttribute(glow, 1)
  unit.setAttribute('aGlow', glowAttr)
  chain.frustumCulled = false
  const blockZ: number[] = []
  for (let i = 0; i < blockCount; i++) {
    const t = i / (blockCount - 1)
    const p = curve.getPointAt(t)
    dummy.position.copy(p)
    dummy.lookAt(p.clone().add(curve.getTangentAt(t)))
    dummy.rotateZ(Math.sin(i * 0.7) * 0.25)
    dummy.scale.setScalar(1.1 + (i % 5 === 0 ? 0.35 : 0))
    dummy.updateMatrix()
    chain.setMatrixAt(i, dummy.matrix)
    blockZ.push(p.z)
  }
  dummy.scale.setScalar(1)
  chain.count = 0
  scene.add(chain)
  const lineMat = track(new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.55, toneMapped: false }))
  const link = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 600, 0.05, 6)), lineMat)
  scene.add(link)

  // transactions: light pulses travelling the chain
  const PULSES = o.mobile ? 14 : 28
  const pulseTex = track(glowTexture(255, 220, 160))
  const pulseMat = track(new THREE.SpriteMaterial({ map: pulseTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xffb547 }))
  const pulses = Array.from({ length: PULSES }, (_, k) => {
    const sp = new THREE.Sprite(pulseMat)
    sp.scale.setScalar(1.1)
    scene.add(sp)
    return { sp, u: k / PULSES, v: 0.004 + Math.random() * 0.004 }
  })

  // ---------- station pieces ----------
  const roots = Array.from({ length: STATIONS }, () => { const g = new THREE.Group(); scene.add(g); return g })
  const updaters: ((t: number) => void)[] = []

  // 0 · start: the genesis block, with a core of data inside
  {
    const m = bmat('#ffb547', false)
    const cube = new THREE.Mesh(unit, m)
    cube.scale.setScalar(6.2)
    cube.position.set(side * 8, 1, Z(0) - 10)
    roots[0].add(cube)
    const N = o.mobile ? 900 : 2200
    const g = track(new THREE.BufferGeometry())
    const p = new Float32Array(N * 3)
    for (let k = 0; k < N; k++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(Math.cbrt(Math.random()) * 2.2)
      p.set([v.x, v.y, v.z], k * 3)
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    const core = new THREE.Points(g, track(new THREE.PointsMaterial({ map: pulseTex, size: 0.16, color: 0xffcf80, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })))
    core.position.copy(cube.position)
    roots[0].add(core)
    const label = new THREE.Mesh(track(new THREE.PlaneGeometry(4, 1)), track(new THREE.MeshBasicMaterial({
      map: track(canvasTexture(512, 128, (x) => { x.fillStyle = '#ffcf80'; x.font = '600 56px Tektur, monospace'; x.textAlign = 'center'; x.fillText('BLOCK #0', 256, 82) })),
      transparent: true, toneMapped: false })))
    label.position.set(side * 8, -3.4, Z(0) - 6.8)
    roots[0].add(label)
    updaters.push((t) => {
      if (o.reduced) return
      cube.rotation.set(t * 0.12, t * 0.18, 0)
      core.rotation.set(-t * 0.2, t * 0.3, 0)
    })
  }

  // 1 · builder: a holographic terminal typing code that becomes blocks
  {
    const code = [
      'const builder = "Sina Dali"',
      'stack.push("web3", "ai", "tech")',
      'while (community.isHere) {',
      '  ship(ideas)',
      '  learn(everyDay)',
      '}',
      'deploy({ loyalty: Infinity })',
      '// block confirmed ✓',
    ]
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = 640
    const x = c.getContext('2d')!
    const tex = track(new THREE.CanvasTexture(c))
    tex.colorSpace = THREE.SRGBColorSpace
    let shown = 0, lastDraw = -1
    const draw = (n: number) => {
      x.clearRect(0, 0, 1024, 640)
      x.fillStyle = 'rgba(6,20,30,0.82)'
      x.fillRect(0, 0, 1024, 640)
      x.strokeStyle = '#38e1ff'
      x.lineWidth = 4
      x.strokeRect(2, 2, 1020, 636)
      x.fillStyle = '#38e1ff'
      ;[0, 1, 2].forEach((k) => { x.beginPath(); x.arc(36 + k * 28, 34, 8, 0, 7); x.fill() })
      x.font = '500 36px Tektur, monospace'
      let left = n
      code.forEach((line, k) => {
        const part = line.slice(0, Math.max(0, left))
        left -= line.length
        x.fillStyle = line.startsWith('//') ? '#7dffb2' : k % 3 === 0 ? '#ffffff' : '#9feeff'
        x.fillText(part, 40, 110 + k * 64)
        if (left < 0 && part.length < line.length) { x.fillStyle = '#38e1ff'; x.fillRect(46 + x.measureText(part).width, 82 + k * 64, 18, 36) }
      })
      tex.needsUpdate = true
    }
    const total = code.join('').length
    draw(0)
    const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(8, 5)), track(new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide })))
    screen.position.set(side * 8, 2, Z(1) - 6)
    screen.rotation.y = -side * 0.35
    roots[1].add(screen)
    const bits = new THREE.InstancedMesh(unit, bmat('#38e1ff', true), 18)
    bits.frustumCulled = false
    const bg = new Float32Array(18).fill(1)
    bits.geometry = unit.clone()
    bits.geometry.setAttribute('aGlow', new THREE.InstancedBufferAttribute(bg, 1))
    track(bits.geometry)
    roots[1].add(bits)
    updaters.push((t) => {
      const n = o.reduced ? total : Math.min(total, Math.floor(((t * 18) % (total + 60))))
      if (n !== lastDraw && Math.floor(t * 20) % 2 === 0) { draw(n); lastDraw = n; shown = n }
      for (let k = 0; k < 18; k++) {
        const ph = ((o.reduced ? 0.5 : t * 0.15) + k / 18) % 1
        dummy.position.set(side * (8 + Math.sin(k * 2.1) * 3), -1.2 - ph * 1.5 + Math.sin(ph * Math.PI) * 1.2, Z(1) - 6 + 2 + ph * 6)
        dummy.rotation.set(ph * 3 + k, ph * 2, 0)
        dummy.scale.setScalar(0.25 + ph * 0.45)
        dummy.updateMatrix()
        bits.setMatrixAt(k, dummy.matrix)
      }
      bits.instanceMatrix.needsUpdate = true
      dummy.scale.setScalar(1)
      if (!o.reduced) screen.position.y = 2 + Math.sin(t * 0.8) * 0.12
      void shown
    })
  }

  // 2 · since 2019: one block per milestone, each built on the last
  {
    o.years.forEach((y, k) => {
      const m = bmat('#7dffb2', false)
      const b = new THREE.Mesh(unit, m)
      const size = 2.6
      b.scale.setScalar(size)
      b.position.set(side * (2 + k * 3.6), -2 + k * 1.5, Z(2) - 4 - k * 3)
      b.rotation.y = -side * 0.4
      roots[2].add(b)
      const hash = '0x' + Array.from({ length: 6 }, (_, j) => ((k * 7 + j * 13) % 16).toString(16)).join('') + '…'
      const lbl = new THREE.Mesh(track(new THREE.PlaneGeometry(2.4, 1.2)), track(new THREE.MeshBasicMaterial({
        map: track(canvasTexture(512, 256, (x) => {
          x.textAlign = 'center'
          x.fillStyle = '#c9ffe0'
          x.font = '700 104px Tektur, monospace'
          x.fillText(y, 256, 128)
          x.fillStyle = '#7dffb2'
          x.font = '500 36px Tektur, monospace'
          x.fillText(hash, 256, 196)
        })), transparent: true, toneMapped: false, depthWrite: false })))
      lbl.position.set(0, 0, 0.51)
      lbl.scale.setScalar(1 / size * 2.4)
      b.add(lbl)
      if (k > 0) {
        const prev = new THREE.Vector3(side * (2 + (k - 1) * 3.6), -2 + (k - 1) * 1.5, Z(2) - 4 - (k - 1) * 3)
        const beam = new THREE.Mesh(track(new THREE.TubeGeometry(new THREE.LineCurve3(prev, b.position.clone()), 4, 0.05, 6)), track(new THREE.MeshBasicMaterial({ color: 0x7dffb2, toneMapped: false })))
        roots[2].add(beam)
      }
      updaters.push((t) => { if (!o.reduced) b.position.y = -2 + k * 1.5 + Math.sin(t * 0.7 + k) * 0.12 })
    })
  }

  // 3 · ZAXweb3: a community network, every node linked to one home
  {
    const grp = new THREE.Group()
    grp.position.set(side * 8, 1, Z(3) - 6)
    roots[3].add(grp)
    const N = o.mobile ? 70 : 140
    const nodes: THREE.Vector3[] = []
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let k = 0; k < N; k++) {
      const yy = 1 - (k / (N - 1)) * 2, r = Math.sqrt(1 - yy * yy), th = golden * k
      nodes.push(new THREE.Vector3(Math.cos(th) * r, yy, Math.sin(th) * r).multiplyScalar(5.5 + Math.sin(k) * 0.6))
    }
    const dots = new THREE.InstancedMesh(track(new THREE.SphereGeometry(0.11, 10, 10)), track(new THREE.MeshBasicMaterial({ color: 0xd8ccff, toneMapped: false })), N)
    nodes.forEach((n, k) => { dummy.position.copy(n); dummy.updateMatrix(); dots.setMatrixAt(k, dummy.matrix) })
    grp.add(dots)
    const seg: number[] = []
    nodes.forEach((n, k) => {
      if (k % 2 === 0) seg.push(0, 0, 0, n.x, n.y, n.z)
      let best = -1, bd = 1e9
      nodes.forEach((m2, j) => { if (j !== k) { const d = n.distanceToSquared(m2); if (d < bd) { bd = d; best = j } } })
      if (best > k) seg.push(n.x, n.y, n.z, nodes[best].x, nodes[best].y, nodes[best].z)
    })
    const lg = track(new THREE.BufferGeometry())
    lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3))
    grp.add(new THREE.LineSegments(lg, track(new THREE.LineBasicMaterial({ color: 0xa98bff, transparent: true, opacity: 0.35, toneMapped: false }))))
    const coreMesh = new THREE.Mesh(unit, bmat('#a98bff', false))
    coreMesh.scale.setScalar(2.2)
    grp.add(coreMesh)
    const halo = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: track(glowTexture(190, 160, 255)), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 })))
    halo.scale.setScalar(9)
    grp.add(halo)
    const travellers = Array.from({ length: 20 }, (_, k) => {
      const sp = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: pulseTex, color: 0xcbb8ff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })))
      sp.scale.setScalar(0.6)
      grp.add(sp)
      return { sp, n: nodes[(k * 7) % N], ph: k / 20 }
    })
    updaters.push((t) => {
      if (!o.reduced) { grp.rotation.y = t * 0.1; coreMesh.rotation.set(t * 0.3, t * 0.4, 0) }
      travellers.forEach((q) => { const f = (q.ph + t * 0.35) % 1; q.sp.position.copy(q.n).multiplyScalar(1 - f) })
    })
  }

  // 4 · the work: floating NFT cards and an orbiting planet
  {
    const grp = new THREE.Group()
    grp.position.set(side * 7, 1, Z(4) - 6)
    roots[4].add(grp)
    const palettes = [['#ff6bd6', '#2a0d26'], ['#38e1ff', '#06202a'], ['#ffcc4d', '#2a1d05'], ['#7dffb2', '#06261a'], ['#a98bff', '#160d2e']]
    const cards = palettes.map(([fg, bgc], k) => {
      const card = new THREE.Mesh(track(new RoundedBoxGeometry(2.2, 2.75, 0.06, 4, 0.08)), track(new THREE.MeshPhysicalMaterial({ map: track(pixelCritter(1021 + k * 377, bgc, fg)), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.6 })))
      const a = (k - 2) * 0.42
      card.position.set(Math.sin(a) * 6 - side * 2, Math.cos(k * 1.7) * 0.8 + 0.6, Math.cos(a) * 2 - 2 - Math.abs(k - 2))
      card.rotation.y = -a * 0.6 - side * 0.3
      grp.add(card)
      return card
    })
    const planet = new THREE.Mesh(track(new THREE.SphereGeometry(2.2, 64, 48)), track(new THREE.ShaderMaterial({
      uniforms: { t: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: `uniform float t; varying vec3 vN; varying vec3 vP;
        void main(){ float b = sin(vP.y * 5. + sin(vP.x * 2. + t * .3) * 1.5) * .5 + .5;
          vec3 c = mix(vec3(.05,.12,.25), vec3(.2,.75,1.), b * b);
          float rim = pow(1. - abs(vN.z), 3.);
          c += vec3(.3,.8,1.) * rim * 1.4;
          float light = clamp(dot(vN, normalize(vec3(-.5,.6,.6))), .08, 1.);
          gl_FragColor = vec4(c * light + vec3(.2,.6,1.) * rim, 1.); }`,
    })))
    planet.position.set(side * 7, 2.5, -10)
    grp.add(planet)
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.6, 0.03, 8, 160)), track(new THREE.MeshBasicMaterial({ color: 0x9feeff, toneMapped: false })))
    ring.rotation.x = Math.PI / 2.4
    planet.add(ring)
    const sats = Array.from({ length: 6 }, (_, k) => {
      const m = new THREE.Mesh(unit, bmat('#38e1ff', false))
      m.scale.setScalar(0.32)
      grp.add(m)
      return { m, a: (k / 6) * Math.PI * 2, r: 3.6 + (k % 2) * 0.6 }
    })
    updaters.push((t) => {
      ;(planet.material as THREE.ShaderMaterial).uniforms.t.value = t
      if (o.reduced) return
      cards.forEach((c, k) => { c.position.y = Math.cos(k * 1.7) * 0.8 + 0.6 + Math.sin(t * 0.8 + k) * 0.15; c.rotation.z = Math.sin(t * 0.5 + k) * 0.04 })
      planet.rotation.y = t * 0.15
      sats.forEach((q) => {
        const a = q.a + t * 0.5
        q.m.position.set(planet.position.x + Math.cos(a) * q.r, planet.position.y + Math.sin(a) * q.r * 0.38, planet.position.z + Math.sin(a) * q.r)
        q.m.rotation.set(t, t * 1.3, 0)
      })
    })
  }

  // 5 · 300+: a spiral galaxy of 300 coins
  {
    const grp = new THREE.Group()
    grp.position.set(side * 8, 0.5, Z(5) - 8)
    grp.rotation.x = 0.9
    roots[5].add(grp)
    const coinGeo = track(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 32))
    const goldM = track(new THREE.MeshPhysicalMaterial({ color: 0xffc34d, metalness: 1, roughness: 0.22, envMapIntensity: 1.8 }))
    const silverM = track(new THREE.MeshPhysicalMaterial({ color: 0xd7dbe6, metalness: 1, roughness: 0.18, envMapIntensity: 1.8 }))
    const N = 300
    const gMesh = new THREE.InstancedMesh(coinGeo, goldM, N)
    const sMesh = new THREE.InstancedMesh(coinGeo, silverM, N)
    gMesh.frustumCulled = sMesh.frustumCulled = false
    const coins = Array.from({ length: N }, (_, k) => {
      const arm = k % 3, d = Math.pow(Math.random(), 0.7) * 8 + 0.6
      return { gold: k % 4 !== 0, a: arm * (Math.PI * 2 / 3) + d * 0.55 + (Math.random() - 0.5) * 0.5, d, y: (Math.random() - 0.5) * 0.8, spin: Math.random() * 6 }
    })
    let gi = 0, si = 0
    coins.forEach((c) => { if (c.gold) gi++; else si++ })
    gMesh.count = gi
    sMesh.count = si
    grp.add(gMesh, sMesh)
    const center = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: track(glowTexture(255, 200, 90)), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })))
    center.scale.setScalar(8)
    grp.add(center)
    updaters.push((t) => {
      let g = 0, sv = 0
      coins.forEach((c) => {
        const a = c.a + (o.reduced ? 0 : t * (0.35 / Math.sqrt(c.d)))
        dummy.position.set(Math.cos(a) * c.d, c.y, Math.sin(a) * c.d)
        dummy.rotation.set(Math.PI / 2, c.spin + (o.reduced ? 0 : t * 1.2), 0)
        dummy.updateMatrix()
        if (c.gold) gMesh.setMatrixAt(g++, dummy.matrix)
        else sMesh.setMatrixAt(sv++, dummy.matrix)
      })
      gMesh.instanceMatrix.needsUpdate = true
      sMesh.instanceMatrix.needsUpdate = true
    })
  }

  // 6 · learn: a wallet, a key and a shield, the basics of staying safe
  {
    const grp = new THREE.Group()
    grp.position.set(side * 8, 1, Z(6) - 6)
    roots[6].add(grp)
    const walletM = track(new THREE.MeshPhysicalMaterial({ color: 0x15322d, roughness: 0.55, clearcoat: 0.4, envMapIntensity: 0.8 }))
    const goldM = track(new THREE.MeshPhysicalMaterial({ color: 0xffc34d, metalness: 1, roughness: 0.25, envMapIntensity: 1.6 }))
    const wallet = new THREE.Group()
    const body = new THREE.Mesh(track(new RoundedBoxGeometry(3.6, 2.4, 0.6, 6, 0.18)), walletM)
    wallet.add(body)
    const flap = new THREE.Mesh(track(new RoundedBoxGeometry(1.4, 0.9, 0.18, 4, 0.12)), walletM)
    flap.position.set(1.2, 0, 0.36)
    wallet.add(flap)
    const clasp = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 24)), goldM)
    clasp.rotation.x = Math.PI / 2
    clasp.position.set(1.45, 0, 0.47)
    wallet.add(clasp)
    wallet.position.set(-side * 1.5, 0.3, 0)
    grp.add(wallet)
    const keyG = new THREE.Group()
    const bow = new THREE.Mesh(track(new THREE.TorusGeometry(0.55, 0.14, 16, 48)), goldM)
    keyG.add(bow)
    const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 16)), goldM)
    shaft.rotation.z = Math.PI / 2
    shaft.position.x = 1.6
    keyG.add(shaft)
    ;[2.2, 2.55].forEach((xx) => { const tooth = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.45, 0.12)), goldM); tooth.position.set(xx, -0.25, 0); keyG.add(tooth) })
    keyG.position.set(side * 3.2, 2.6, 1)
    grp.add(keyG)
    const sh = new THREE.Shape()
    sh.moveTo(0, 1.4); sh.quadraticCurveTo(0.9, 1.2, 1.2, 1.1); sh.quadraticCurveTo(1.25, -0.6, 0, -1.5); sh.quadraticCurveTo(-1.25, -0.6, -1.2, 1.1); sh.quadraticCurveTo(-0.9, 1.2, 0, 1.4)
    const shieldGeo = track(new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4 }))
    shieldGeo.center()
    const shield = new THREE.Mesh(shieldGeo, track(new THREE.MeshPhysicalMaterial({ color: 0x1f8f78, metalness: 0.6, roughness: 0.3, emissive: 0x0d5c4c, emissiveIntensity: 0.8, clearcoat: 1, envMapIntensity: 1.4 })))
    shield.position.set(side * 3.4, -1.6, 0.5)
    grp.add(shield)
    updaters.push((t) => {
      if (o.reduced) return
      wallet.rotation.set(Math.sin(t * 0.4) * 0.15, t * 0.25, 0)
      keyG.rotation.set(t * 0.3, t * 0.5, Math.sin(t) * 0.2)
      shield.rotation.y = Math.sin(t * 0.6) * 0.6
      wallet.position.y = 0.3 + Math.sin(t * 0.7) * 0.15
    })
  }

  // 7 · contact: a transaction from the visitor to Sina, confirmed
  {
    const grp = new THREE.Group()
    grp.position.set(side * 7.5, 1, Z(7) - 8)
    roots[7].add(grp)
    const from = new THREE.Vector3(-side * 5, -1, 2), to = new THREE.Vector3(side * 4, 1.5, -2)
    const arc = new THREE.QuadraticBezierCurve3(from, new THREE.Vector3(0, 5, 0), to)
    grp.add(new THREE.Mesh(track(new THREE.TubeGeometry(arc, 80, 0.04, 6)), track(new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.6, toneMapped: false }))))
    const you = new THREE.Mesh(unit, bmat('#ffffff', false))
    you.scale.setScalar(1.2)
    you.position.copy(from)
    grp.add(you)
    const me = new THREE.Mesh(unit, bmat('#ffb547', false))
    me.scale.setScalar(2.8)
    me.position.copy(to)
    grp.add(me)
    const tx = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: pulseTex, color: 0xffe0a0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })))
    tx.scale.setScalar(1.6)
    grp.add(tx)
    const burst = new THREE.Mesh(track(new THREE.RingGeometry(1, 1.12, 64)), track(new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, toneMapped: false, side: THREE.DoubleSide })))
    burst.position.copy(to)
    grp.add(burst)
    updaters.push((t) => {
      const f = o.reduced ? 1 : (t * 0.3) % 1.4
      const k = Math.min(1, f)
      tx.position.copy(arc.getPoint(smooth(k)))
      tx.visible = f < 1
      const b = clamp((f - 1) / 0.4)
      burst.scale.setScalar(1.5 + b * 3)
      ;(burst.material as THREE.MeshBasicMaterial).opacity = f >= 1 ? 1 - b : 0
      if (!o.reduced) { me.rotation.set(t * 0.2, t * 0.3, 0); you.rotation.set(t * 0.4, t * 0.2, 0) }
    })
  }

  // ---------- floating dust ----------
  const DUST = o.mobile ? 1200 : 3000
  const dustGeo = track(new THREE.BufferGeometry())
  const dp = new Float32Array(DUST * 3)
  for (let k = 0; k < DUST; k++) {
    dp[k * 3] = (Math.random() - 0.3 * side) * 60
    dp[k * 3 + 1] = (Math.random() - 0.5) * 26
    dp[k * 3 + 2] = 40 - Math.random() * (SPACING * STATIONS + 40)
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  const dustMat = track(new THREE.PointsMaterial({ map: pulseTex, size: 0.16, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe3c2 }))
  scene.add(new THREE.Points(dustGeo, dustMat))

  // ---------- post ----------
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2), 0.8, 0.55, 0.62)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: o.reduced ? 0 : 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform float grain; varying vec2 vUv;
      float r(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float v = smoothstep(1.2, .3, length((vUv - .5) * vec2(1.3, 1.)));
        c *= mix(.5, 1., v);
        c += (r(vUv * 1000. + time) - .5) * .022 * grain;
        gl_FragColor = vec4(c, 1.);
      }`,
  })
  composer.addPass(grade)

  // ---------- camera along the stations ----------
  const camAt = (i: number) => new THREE.Vector3(-side * 3.5, 1.6, Z(i) + 15)
  const lookAt = (i: number) => new THREE.Vector3(side * 6.5, 0.6, Z(i) - 6)
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), lookS = new THREE.Vector3(), posS = new THREE.Vector3()
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  const onMove = (e: PointerEvent) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5 }
  window.addEventListener('pointermove', onMove, { passive: true })
  const lightOff = new THREE.Vector3(-side * 2, 5, 6)
  const accent = new THREE.Color(), fogTarget = new THREE.Color(), c1 = new THREE.Color(), c2 = new THREE.Color()

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight)
    composer.setSize(window.innerWidth, window.innerHeight)
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
  }

  // keep it smooth: lower the resolution a little on slow devices
  let slow = 0, fast = 0
  const adapt = (dt: number) => {
    if (dt > 0.026) { slow++; fast = 0 } else if (dt < 0.014) { fast++; slow = 0 }
    if (slow > 45 && pr > 0.75) { pr = Math.max(0.75, pr - 0.2); renderer.setPixelRatio(pr); composer.setPixelRatio(pr); slow = 0 }
    if (fast > 240 && pr < Math.min(window.devicePixelRatio, 1.5)) { pr = Math.min(1.5, pr + 0.1); renderer.setPixelRatio(pr); composer.setPixelRatio(pr); fast = 0 }
  }

  let first = true
  return {
    resize,
    render(t: number, dt: number, station: number, intro: number) {
      s = station
      if (!Number.isFinite(dt) || dt < 0) dt = 0.016
      adapt(dt)
      const i = Math.min(STATIONS - 2, Math.floor(s))
      const f = smooth(clamp(s - i))
      pos.lerpVectors(camAt(i), camAt(i + 1), f)
      look.lerpVectors(lookAt(i), lookAt(i + 1), f)
      if (s >= STATIONS - 1) { pos.copy(camAt(STATIONS - 1)); look.copy(lookAt(STATIONS - 1)) }
      const swing = Math.sin(Math.PI * f)
      const k = o.reduced ? 1 : 1 - Math.exp(-dt * 4)
      mouse.sx += (mouse.x - mouse.sx) * k
      mouse.sy += (mouse.y - mouse.sy) * k
      pos.x += side * swing * 2.5 + mouse.sx * 1.6
      pos.y += swing * 1 - mouse.sy * 1 + (o.reduced ? 0 : Math.sin(t * 0.5) * 0.1)
      pos.z += (1 - intro) * 22
      if (first) { posS.copy(pos); lookS.copy(look); first = false }
      posS.lerp(pos, o.reduced ? 1 : 1 - Math.exp(-dt * 6))
      lookS.lerp(look, o.reduced ? 1 : 1 - Math.exp(-dt * 6))
      camera.position.copy(posS)
      camera.lookAt(lookS)
      camera.rotateZ(-side * swing * 0.03)
      const w = window.innerWidth, h = window.innerHeight
      if (w > 900) camera.setViewOffset(w * 1.22, h, o.rtl ? w * 0.22 : 0, 0, w, h)
      else camera.setViewOffset(w, h * 1.3, 0, 0, w, h)

      // the chain is mined block by block as you travel
      const frontZ = camera.position.z - 75
      let lo = 0, hi = blockCount
      while (lo < hi) { const mid = (lo + hi) >> 1; if (blockZ[mid] > frontZ) lo = mid + 1; else hi = mid }
      chain.count = lo
      for (let b = 0; b < lo; b++) {
        const g = clamp((blockZ[b] - frontZ) / 14)
        glow[b] = Math.min(1, 0.55 + g * 0.45) + (b % 5 === 0 ? 0.3 : 0)
      }
      glowAttr.needsUpdate = true
      const lastU = lo / blockCount
      pulses.forEach((p) => {
        p.u = (p.u + p.v * dt * 10) % 1
        const u = p.u * lastU
        p.sp.position.copy(curve.getPointAt(clamp(u, 0, 0.9999)))
        p.sp.visible = lo > 2
      })

      // colour follows the chapter
      const a = PALETTE[i], b = PALETTE[Math.min(STATIONS - 1, i + 1)]
      accent.copy(c1.set(a.accent)).lerp(c2.set(b.accent), f)
      fogTarget.setHex(a.fog).lerp(c2.setHex(b.fog), f)
      ;(scene.fog as THREE.FogExp2).color.copy(fogTarget)
      ;(scene.background as THREE.Color).copy(fogTarget)
      chainMat.uniforms.uColor.value.copy(accent)
      lineMat.color.copy(accent)
      pulseMat.color.copy(accent)
      dustMat.color.copy(accent).lerp(c1.setRGB(1, 1, 1), 0.65)
      accentLight.color.copy(accent)
      accentLight.position.copy(lookS).add(lightOff)
      shaderMats.forEach((m) => { m.uniforms.uFog.value.copy(fogTarget); m.uniforms.uTime.value = t })
      roots.forEach((g, k) => { g.visible = Math.abs(s - k) < 1.35 })

      updaters.forEach((u) => u(t))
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
