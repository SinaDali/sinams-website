// Calm generative ambient music, made live with the Web Audio API.
// Slow pads, a soft low drone, distant bells and wind. No drums.
type Music = { start(): boolean; stop(): void; readonly on: boolean }

let ac: AudioContext | null = null
let out: GainNode
let bus: GainNode
let verb: ConvolverNode
let timer: ReturnType<typeof setInterval> | null = null
let on = false
let nextPad = 0
let nextBell = 0
let ci = 0

const mt = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const CHORDS = [
  [50, 57, 64, 69],
  [46, 53, 62, 65],
  [48, 55, 64, 67],
  [45, 52, 60, 64],
]
const SCALE = [62, 64, 67, 69, 72, 74, 76, 79, 81]

function impulse(seconds: number) {
  const a = ac!
  const len = (a.sampleRate * seconds) | 0
  const b = a.createBuffer(2, len, a.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
  }
  return b
}

function pad(chord: number[], t: number, d: number) {
  const a = ac!
  chord.forEach((m, k) => {
    ;(['triangle', 'sine'] as OscillatorType[]).forEach((type, j) => {
      const o = a.createOscillator()
      const f = a.createBiquadFilter()
      const g = a.createGain()
      const p = a.createStereoPanner()
      o.type = type
      o.frequency.value = mt(m) * (j ? 2 : 1)
      o.detune.value = (Math.random() - 0.5) * 10
      f.type = 'lowpass'
      f.frequency.setValueAtTime(500, t)
      f.frequency.linearRampToValueAtTime(1100 + k * 100, t + d * 0.5)
      f.frequency.linearRampToValueAtTime(500, t + d + 5)
      p.pan.value = (k / 3 - 0.5) * 0.8
      const lv = j ? 0.006 : 0.016
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(lv, t + 4)
      g.gain.setValueAtTime(lv, t + d)
      g.gain.linearRampToValueAtTime(0, t + d + 6)
      o.connect(f).connect(g).connect(p).connect(bus)
      o.start(t)
      o.stop(t + d + 6.2)
    })
  })
}

function bell(m: number, t: number, v: number) {
  const a = ac!
  const c = a.createOscillator()
  const mo = a.createOscillator()
  const mg = a.createGain()
  const g = a.createGain()
  const p = a.createStereoPanner()
  c.frequency.value = mt(m)
  mo.frequency.value = mt(m) * 2
  mg.gain.setValueAtTime(mt(m) * 1.2, t)
  mg.gain.exponentialRampToValueAtTime(1, t + 2)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.035 * v, t + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 4.5)
  p.pan.value = Math.random() * 1.4 - 0.7
  mo.connect(mg).connect(c.frequency)
  c.connect(g).connect(p)
  p.connect(bus)
  p.connect(verb)
  c.start(t)
  mo.start(t)
  c.stop(t + 4.6)
  mo.stop(t + 4.6)
}

function tick() {
  const a = ac!
  const t = a.currentTime
  if (t >= nextPad - 0.2) {
    const s = Math.max(t, nextPad)
    pad(CHORDS[ci++ % CHORDS.length], s, 13)
    nextPad = s + 13
  }
  if (t >= nextBell) {
    bell(SCALE[(Math.random() * SCALE.length) | 0], t + 0.05, 0.6 + Math.random() * 0.4)
    nextBell = t + 3 + Math.random() * 5
  }
}

function init() {
  const a = (ac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)())
  out = a.createGain()
  out.gain.value = 0
  bus = a.createGain()
  verb = a.createConvolver()
  verb.buffer = impulse(6)
  const wet = a.createGain()
  wet.gain.value = 0.55
  const lp = a.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 4800
  const comp = a.createDynamicsCompressor()
  comp.threshold.value = -24
  comp.ratio.value = 2.5
  const delay = a.createDelay(2)
  const fb = a.createGain()
  delay.delayTime.value = 0.8
  fb.gain.value = 0.35
  bus.connect(lp)
  bus.connect(verb)
  bus.connect(delay)
  delay.connect(fb).connect(delay)
  delay.connect(verb)
  verb.connect(wet).connect(lp)
  lp.connect(comp).connect(out).connect(a.destination)

  // low drone that breathes slowly
  const d1 = a.createOscillator()
  const d2 = a.createOscillator()
  const dg = a.createGain()
  const lfo = a.createOscillator()
  const lg = a.createGain()
  d1.frequency.value = mt(38)
  d2.frequency.value = mt(45)
  d2.detune.value = 4
  dg.gain.value = 0.04
  lfo.frequency.value = 0.05
  lg.gain.value = 0.02
  lfo.connect(lg).connect(dg.gain)
  d1.connect(dg)
  d2.connect(dg)
  dg.connect(lp)
  d1.start()
  d2.start()
  lfo.start()

  // soft wind
  const nb = a.createBuffer(1, a.sampleRate * 4, a.sampleRate)
  const nd = nb.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  const ns = a.createBufferSource()
  ns.buffer = nb
  ns.loop = true
  const nf = a.createBiquadFilter()
  nf.type = 'bandpass'
  nf.Q.value = 2.5
  nf.frequency.value = 400
  const nl = a.createOscillator()
  const nlg = a.createGain()
  nl.frequency.value = 0.03
  nlg.gain.value = 220
  nl.connect(nlg).connect(nf.frequency)
  const ng = a.createGain()
  ng.gain.value = 0.02
  ns.connect(nf).connect(ng).connect(verb)
  ns.start()
  nl.start()

  nextPad = a.currentTime + 0.1
  nextBell = a.currentTime + 4
  timer = setInterval(tick, 120)
}

export const music: Music = {
  start() {
    try {
      if (!ac) init()
      const a = ac!
      a.resume()
      on = true
      const t = a.currentTime
      out.gain.cancelScheduledValues(t)
      out.gain.setValueAtTime(out.gain.value, t)
      out.gain.linearRampToValueAtTime(0.85, t + 4)
    } catch {
      on = false
    }
    return on
  },
  stop() {
    on = false
    if (!ac) return
    const t = ac.currentTime
    out.gain.cancelScheduledValues(t)
    out.gain.setValueAtTime(out.gain.value, t)
    out.gain.linearRampToValueAtTime(0, t + 0.6)
  },
  get on() {
    return on
  },
}

export const stopTimer = () => {
  if (timer) clearInterval(timer)
}
