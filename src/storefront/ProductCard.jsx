import Stepper from './Stepper.jsx'
import { baht } from './shop.js'

/* art เป็น SVG จากค่าคงที่ใน goods.js เท่านั้น ไม่มีข้อความจากฐานข้อมูล */
export const Art = ({ svg, className }) => <span className={className} dangerouslySetInnerHTML={{ __html: svg }} />

export default function ProductCard({ product: p, qty, change, foodDay, as: Name = 'h3' }) {
  return (
    <li className={`sf-card${p.inStock ? '' : ' out'}`}>
      <div className={`pic ${p.kind}`}>
        {p.img ? <img src={p.img} alt="" loading="lazy" /> : <Art svg={p.art} className="art" />}
        <div className="act">
          <Stepper product={p} qty={qty} change={change} addLabel={p.kind === 'food' ? 'จอง' : 'ใส่ตะกร้า'} />
        </div>
      </div>
      <p className="price"><b>{baht(p.price)}</b> บาท</p>
      <Name className="name">{p.name}</Name>
      <p className="unit">{p.kind === 'food' ? `รับวัน${foodDay?.full ?? 'อังคาร/พฤหัสบดี'}` : p.unit}</p>
    </li>
  )
}
