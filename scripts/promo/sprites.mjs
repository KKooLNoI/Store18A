// สร้างภาพผักหมุน public/veg3d/*.webp จากโมเดลใน src/three/models.js
// รันใหม่เมื่อแก้โมเดล:  node scripts/promo/sprites.mjs   (ต้องมี playwright)
import { mkdirSync, writeFileSync } from 'node:fs'
import { openPages } from './browser.mjs'

const { page, close, root } = await openPages('sprites.html')
try {
  const p = await page({ width: 400, height: 400 })
  const dir = `${root}/public/veg3d`
  mkdirSync(dir, { recursive: true })
  for (const id of await p.evaluate(() => window.ids)) {
    if (id === 'basket') continue
    const url = await p.evaluate(([i, size]) => window.sheet(i, size, 20), [id, id === 'plate' ? 440 : 280])
    writeFileSync(`${dir}/${id}.webp`, Buffer.from(url.split(',')[1], 'base64'))
  }
} finally {
  await close()
}
