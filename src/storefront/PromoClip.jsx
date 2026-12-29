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
        <video controls playsInline preload="none" poster="/promo/store18a-poster.jpg" width="1080" height="1920"
          aria-label="คลิปแนะนำร้านค้าซอย 18A และสวนยายศรี">
          <source src="/promo/store18a.mp4" type="video/mp4" />
        </video>
        <div className="sf-clip-copy">
          <h2 id="clip-title">คลิปสวน 20 วิ</h2>
          <p>เปิดเสียงแล้วกดดูเลย ถูกใจก็แชร์ให้เพื่อนบ้านด้วยนะ</p>
          <div className="sf-row">
            <button type="button" className="sf-btn pink" onClick={share}>แชร์ให้เพื่อน</button>
            <a className="sf-btn white" href="/promo/store18a.mp4" download="store18a.mp4">โหลดคลิป</a>
          </div>
          <p role="status" className="sf-status">{msg}</p>
        </div>
      </div>
    </section>
  )
}
