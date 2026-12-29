import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* ลิงก์รูปพรีวิวตอนแชร์ต้องเป็น URL เต็ม: ใช้ SITE_URL ถ้าตั้งไว้ ไม่งั้นใช้โดเมนที่ Vercel ให้มาตอน build */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL
const siteUrl = (process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : '')).replace(/\/$/, '')

const siteUrlPlugin = {
  name: 'site-url',
  transformIndexHtml: html => html.replaceAll('__SITE_URL__', siteUrl),
}

export default defineConfig({
  plugins: [react(), siteUrlPlugin],
})
