// Photographs the 3D scenes: the stills for devices without 3D, and the picture shown when the link is shared.
// Run it again whenever the art in the frames changes:
//   npm run dev                  (in one terminal)
//   node scripts/stills.mjs      (in another; needs Google Chrome. CHROME=path if it is not in the usual place)
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'

const require = createRequire(import.meta.url)
const sharp = require('sharp') // both come with next
const WebSocket = require('next/dist/compiled/ws')
const SITE = process.env.SITE ?? 'http://localhost:3000/en'
const CHROME = process.env.CHROME ?? [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => fs.existsSync(p))

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stills-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
const port = await new Promise((ok) => { let s = ''; chrome.stderr.on('data', (d) => { s += d; const m = s.match(/ws:\/\/[^:]+:(\d+)/); if (m) ok(m[1]) }) })
const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl, { maxPayload: 2 ** 28 })
await new Promise((ok) => ws.on('open', ok))
let id = 0
const waiting = new Map()
ws.on('message', (m) => { const d = JSON.parse(m); waiting.get(d.id)?.(d.result); waiting.delete(d.id) })
const send = (method, params = {}) => new Promise((ok) => { waiting.set(++id, ok); ws.send(JSON.stringify({ id, method, params })) })
const run = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value

// reduced motion: everything stands in its finished pose
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
async function shoot(width, height, { bare = false, scale = 1, extra = '' } = {}) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false })
  await send('Page.navigate', { url: SITE })
  for (let k = 0; !(await run(`!!window.sky && document.documentElement.classList.contains('webgl')`)); k++) {
    if (k > 200) throw Error('the 3D scene did not start')
    await wait(200)
  }
  await run(`(() => {
    const s = document.createElement('style')
    s.textContent = 'body > *:not(main), main > *:not(.stage):not(.shot), nextjs-portal { visibility: hidden !important }'
    document.head.append(s)
    window.sky.scene.getObjectByName('home').visible = ${!bare}
    document.querySelector('main').insertAdjacentHTML('beforeend', ${JSON.stringify(extra)})
    return document.fonts.ready.then(() => 1)
  })()`)
  await wait(2500)
  return Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64')
}

fs.mkdirSync('public/stills', { recursive: true })
const webp = (buf, name) => sharp(buf).webp({ quality: 80 }).toFile(`public/stills/${name}.webp`)
await webp(await shoot(1600, 1000), 'home')
await webp(await shoot(1600, 1000, { bare: true }), 'sky')
await webp(await shoot(430, 932, { scale: 2 }), 'home-tall')
await webp(await shoot(430, 932, { scale: 2, bare: true }), 'sky-tall')
const words = `<div class="shot" style="position:fixed;inset:auto 0 64px;z-index:9;text-align:center;color:#1b2233">
  <p style="font:700 40px/1.2 Tektur">Builder in Web3, AI &amp; tech</p>
  <p style="font:500 24px/1.6 Sora;color:#4a5368;margin-top:6px">sinams.com</p></div>`
await sharp(await shoot(1200, 630, { extra: words })).jpeg({ quality: 88, mozjpeg: true }).toFile('public/share.jpg')

await send('Browser.close')
await wait(500)
fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
for (const f of ['share.jpg', 'stills/home.webp', 'stills/sky.webp', 'stills/home-tall.webp', 'stills/sky-tall.webp']) console.log(f, Math.round(fs.statSync(`public/${f}`).size / 1024) + ' KB')
