// สร้างคลิปโปรโมท public/promo/store18a.mp4 และรูปพรีวิวตอนแชร์ public/og.jpg
// ราคาผักอ่านจาก src/data.js เปลี่ยนราคาแล้วรันใหม่ได้:  node scripts/promo/render.mjs
// ต้องมี ffmpeg และ playwright (ไม่ได้ใส่ใน package.json เพราะเว็บไม่ต้องใช้)
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { VEGGIE_LIST } from '../../src/data.js'
import { splitPrice } from '../../src/storefront/price.js'

const { chromium } = createRequire(import.meta.url)('playwright')
const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, '../../public/promo')
const tmp = mkdtempSync(join(tmpdir(), 'promo-'))
const FPS = 30, SECONDS = 20, WORKERS = 4, frames = FPS * SECONDS
const veg = VEGGIE_LIST.map(v => ({ name: v.name, ...splitPrice(v, 'ชิ้น') }))

/* เพลงประกอบสังเคราะห์เอง ไม่ติดลิขสิทธิ์: 120 bpm คอร์ด C–Am–F–G */
function music() {
  const sr = 44100, n = sr * SECONDS, buf = new Float32Array(n)
  const hz = m => 440 * 2 ** ((m - 69) / 12)
  const add = (t, len, fn) => {
    const s = Math.floor(t * sr)
    for (let i = 0; i < len * sr && s + i < n; i++) buf[s + i] += fn(i / sr)
  }
  const pluck = (t, m, g) => add(t, 0.9, x => g * Math.exp(-x * 6) * Math.min(1, x * 400) *
    (Math.sin(2 * Math.PI * hz(m) * x) + 0.35 * Math.exp(-x * 14) * Math.sin(8 * Math.PI * hz(m) * x)))
  const chords = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]
  const lead = [79, 0, 76, 79, 0, 81, 79, 0, 76, 0, 72, 74, 0, 76, 74, 0]
  let seed = 7
  const noise = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1
  for (let bar = 0; bar < SECONDS / 2; bar++) {
    const c = chords[bar % 4], t0 = bar * 2, last = bar === SECONDS / 2 - 1
    for (let s = 0; s < 8; s++) {
      const t = t0 + s * 0.25
      if (last && s > 0) break
      pluck(t, c[[0, 2, 1, 3, 2, 1, 3, 2][s]], 0.17)
      if (bar > 0) add(t, 0.05, x => 0.05 * noise() * Math.exp(-x * 90))
      const note = lead[(bar % 2) * 8 + s]
      if (bar > 0 && note) pluck(t, note, 0.13)
    }
    for (const b of last ? [0] : [0, 1]) {
      add(t0 + b, 0.25, x => 0.42 * Math.exp(-x * 16) * Math.sin(2 * Math.PI * (48 * x + 4 * (1 - Math.exp(-x * 30)))))
      add(t0 + b, 0.5, x => 0.16 * Math.exp(-x * 5) * Math.sin(2 * Math.PI * hz(c[0] - 12) * x))
      if (bar > 0 && !last) add(t0 + b + 0.5, 0.09, x => 0.13 * noise() * Math.exp(-x * 45))
    }
    if (last) c.forEach(m => pluck(t0, m, 0.15))
  }
  const wav = Buffer.alloc(44 + n * 2)
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8)
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(sr, 24); wav.writeUInt32LE(sr * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34)
  wav.write('data', 36); wav.writeUInt32LE(n * 2, 40)
  buf.forEach((v, i) => wav.writeInt16LE(Math.round(Math.tanh(v * 1.3) * 30000), 44 + i * 2))
  return wav
}

const browser = await chromium.launch()
try {
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } })
    await page.goto(pathToFileURL(join(here, 'promo.html')).href)
    await page.evaluate(async v => {
      window.setup(v)
      await Promise.all(['700 20px Plex', '20px Marker'].map(f => document.fonts.load(f, 'กA1')))
      await Promise.all([...document.images].map(i => i.decode()))
    }, veg)
    return page
  }
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const page = await open()
    for (let f = w; f < frames; f += WORKERS) {
      await page.evaluate(t => window.seek(t), f / FPS)
      await page.screenshot({ path: join(tmp, `${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 })
    }
  }))
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await og.goto(pathToFileURL(join(here, 'og.html')).href, { waitUntil: 'networkidle' })
  await og.evaluate(() => document.fonts.ready)
  await og.screenshot({ path: join(here, '../../public/og.jpg'), type: 'jpeg', quality: 85 })
  writeFileSync(join(tmp, 'music.wav'), music())
  const ff = (...a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' })
  ff('-framerate', String(FPS), '-i', join(tmp, '%04d.jpg'), '-i', join(tmp, 'music.wav'),
    '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-crf', '25', '-preset', 'medium', '-c:a', 'aac', '-b:a', '128k', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100',
    '-shortest', '-movflags', '+faststart', join(outDir, 'store18a.mp4'))
  ff('-i', join(tmp, '0080.jpg'), '-vf', 'scale=720:-1', '-q:v', '5', join(outDir, 'store18a-poster.jpg'))
} finally {
  await browser.close()
  rmSync(tmp, { recursive: true, force: true })
}
