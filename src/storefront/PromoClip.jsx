import { useState } from 'react'
import { copyText } from './shop.js'

export default function PromoClip() {
  const [msg, setMsg] = useState('')

  async function share() {
    const url = window.location.origin + '/'
    if (navigator.share) {
      try { await navigator.share({ title: 'ร้านค้าซอย 18A', text: 'ผักสดสวนยายศรี ส่งฟรีในหมู่บ้าน', url }) } catch { /* ผู้ใช้กดยกเลิก */ }
      return
    }
    setMsg((await copyText(url)) ? 'คัดลอกลิงก์แล้ว' : url)
  }

  return (
    <section className="sf-clip" id="clip" aria-labelledby="clip-title">
      <div className="sf-in">
        <div>
          <h2 id="clip-title">ดูแก๊งผักใน 20 วิ</h2>
          <p>ถูกใจก็ส่งต่อให้เพื่อนบ้าน หรือโหลดไปลงสตอรี่ได้เลย</p>
          <div className="sf-row">
            <button type="button" className="sf-btn yellow" onClick={share}>แชร์ร้านนี้</button>
            <a className="sf-btn ghost" href="/promo/store18a.mp4" download="store18a.mp4">โหลดคลิป</a>
          </div>
          <p role="status" className="sf-status">{msg}</p>
        </div>
        <video controls playsInline preload="none" poster="/promo/store18a-poster.jpg" width="1080" height="1920"
          aria-label="คลิปแนะนำร้านค้าซอย 18A และสวนยายศรี">
          <source src="/promo/store18a.mp4" type="video/mp4" />
        </video>
      </div>
    </section>
  )
}
