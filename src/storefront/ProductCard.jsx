/* art เป็น SVG จากค่าคงที่ใน goods.js เท่านั้น ไม่มีข้อความจากฐานข้อมูล */
export const Art = ({ svg, className }) => <span className={className} dangerouslySetInnerHTML={{ __html: svg }} />

/* รูปสินค้า: รูปถ่ายก่อน ถ้าไม่มีจึงใช้ภาพวาด */
export const Picture = ({ img, art, className }) => (img
  ? <span className={`${className} ph`}><img src={img} alt="" loading="lazy" decoding="async" /></span>
  : <Art svg={art} className={className} />)

export const unitText = (p, foodDay) => (!p.inStock ? 'หมดชั่วคราว'
  : p.kind === 'food' ? `รับวัน${foodDay?.full ?? 'อังคาร/พฤหัสบดี'}` : p.unit)

export default function ProductCard({ product: p, foodDay, onOpen, as: Name = 'h3' }) {
  return (
    <li className={`sf-card${p.inStock ? '' : ' out'}`}>
      <div className={`pic ${p.kind}`}>
        <Picture img={p.img} art={p.art} className="art" />
      </div>
      {/* ปุ่มขยายคลุมทั้งการ์ด กดที่รูปหรือชื่อก็เปิด pop-up */}
      <Name className="name">
        <button type="button" className="sf-hit" aria-haspopup="dialog" onClick={() => onOpen(p.key)}>{p.name}</button>
      </Name>
      <p className="unit">{unitText(p, foodDay)}</p>
    </li>
  )
}
