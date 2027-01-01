import { baht } from './shop.js'

/* art เป็น SVG จากค่าคงที่ใน goods.js เท่านั้น ไม่มีข้อความจากฐานข้อมูล */
export const Art = ({ svg, className }) => <span className={className} dangerouslySetInnerHTML={{ __html: svg }} />

/* รูปสินค้า: รูปถ่ายก่อน ถ้าไม่มีจึงใช้ภาพวาด */
export const Picture = ({ img, art, className }) => (img
  ? <span className={`${className} ph`}><img src={img} alt="" loading="lazy" decoding="async" /></span>
  : <Art svg={art} className={className} />)

export default function ProductCard({ product: p, foodDay, as: Name = 'h3' }) {
  return (
    <li className={`sf-card${p.inStock ? '' : ' out'}`}>
      <div className={`pic ${p.kind}`}>
        <Picture img={p.img} art={p.art} className="art" />
      </div>
      <p className="price"><b>{baht(p.price)}</b> บาท</p>
      <Name className="name">{p.name}</Name>
      <p className="unit">{!p.inStock ? 'หมดชั่วคราว' : p.kind === 'food' ? `รับวัน${foodDay?.full ?? 'อังคาร/พฤหัสบดี'}` : p.unit}</p>
    </li>
  )
}
