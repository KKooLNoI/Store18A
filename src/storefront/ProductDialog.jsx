import { useEffect, useRef } from 'react'
import { MessageCircle, Phone, X } from 'lucide-react'
import { Picture, unitText } from './ProductCard.jsx'
import { SHOP, telHref } from './shop.js'

/* เอียงรูปตามนิ้วหรือเมาส์ให้ดูมีมิติ เขียนค่าลง CSS ตรงๆ ไม่ต้อง render ใหม่ */
function tilt(e) {
  const box = e.currentTarget, r = box.getBoundingClientRect()
  const at = (pos, size) => Math.max(-.5, Math.min(.5, pos / size - .5))
  box.style.setProperty('--x', at(e.clientX - r.left, r.width))
  box.style.setProperty('--y', at(e.clientY - r.top, r.height))
}
function rest(e) {
  e.currentTarget.style.removeProperty('--x')
  e.currentTarget.style.removeProperty('--y')
}

export default function ProductDialog({ product: p, foodDay, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (p && !d.open) d.showModal()
    if (!p && d.open) d.close()
  }, [p])

  return (
    <dialog ref={ref} className="sf-pop" aria-labelledby="pop-title" onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      {p ? (
        <div className="in">
          <button type="button" className="x" onClick={onClose} aria-label="ปิด"><X aria-hidden="true" /></button>
          <div className="stage" onPointerMove={tilt} onPointerDown={tilt} onPointerLeave={rest} onPointerUp={rest} onPointerCancel={rest}>
            <div key={p.key} className={`tile ${p.kind}`}>
              <Picture img={p.img} art={p.art} className="art" />
            </div>
          </div>
          <p className="hint">แตะแล้วลากที่รูปเพื่อหมุนดู</p>
          <h2 id="pop-title">{p.name}</h2>
          <p className="meta">{p.cat} · {unitText(p, foodDay)}</p>
          {p.desc ? <p>{p.desc}</p> : null}
          {!p.img || p.img.startsWith('/goods/') ? <p className="meta">ภาพประกอบ ของจริงอาจต่างจากรูป</p> : null}
          <div className="sf-row">
            <a className="sf-btn line" href={SHOP.lineUrl} target="_blank" rel="noreferrer"><MessageCircle size={20} aria-hidden="true" />ถามทาง LINE</a>
            <a className="sf-btn" href={telHref(SHOP.phone)}><Phone size={20} aria-hidden="true" />โทรหาร้าน</a>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}
