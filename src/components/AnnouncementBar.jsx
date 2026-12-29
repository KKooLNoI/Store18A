import './AnnouncementBar.css'

const MESSAGES = [
  '🍛 เมนูอาหารทำสดใหม่ ขายเฉพาะวันอังคาร & พฤหัสบดี สั่งจองล่วงหน้าได้ทาง LINE!',
  '🌿 ผักสดเก็บเช้าวันนี้จากสวนยายศรี ปลอดสารพิษ 100%',
  '🚚 ส่งฟรีในหมู่บ้าน ไม่มีขั้นต่ำ',
  '🥬 ผักบุ้ง · กะเพรา · โหระพา · คะน้า · พริกขี้หนู สดใหม่ทุกเช้า',
  '📱 สั่งผักและจองอาหารทาง LINE ได้เลย ตอบไวทุกวัน',
]

export default function AnnouncementBar() {
  const repeated = [...MESSAGES, ...MESSAGES]
  return (
    <div className="ann-bar">
      <div className="ann-track">
        {repeated.map((msg, i) => (
          <span key={i} className="ann-item">
            {msg}
            <span className="ann-sep">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
