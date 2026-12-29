// เปิด vite + chromium สำหรับสคริปต์เรนเดอร์
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')

export async function openPages(file) {
  const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '')
  const server = await createServer({ root, server: { port: 5199 }, logLevel: 'error' })
  await server.listen()
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
  return {
    root,
    async page(viewport, name = file) {
      const p = await browser.newPage({ viewport })
      p.on('pageerror', e => console.error(e.message))
      await p.goto(`${server.resolvedUrls.local[0]}scripts/promo/${name}`)
      await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
      return p
    },
    async close() { await browser.close(); await server.close() },
  }
}
