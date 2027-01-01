/* ส่วนชวนให้สนใจร้าน: ผักเด่นประจำสัปดาห์ เรื่องสวน และเมนูจากผัก */
import { Phone } from 'lucide-react'
import { Picture } from './ProductCard.jsx'
import { FEATURED_VEG, SHOP, telHref, weekIndex } from './shop.js'

/* ร้านเลือกเองได้ที่ FEATURED_VEG ถ้าไม่เลือกหรือของหมด จะหมุนเปลี่ยนเองทุกวันจันทร์ โดยเลือกผักที่มีรูปถ่ายก่อน */
export function Featured({ veg, onOpen }) {
  const stock = veg.filter(p => p.inStock)
  const photo = stock.filter(p => p.img)
  const pool = photo.length ? photo : stock
  const p = stock.find(v => v.name === FEATURED_VEG) ?? pool[weekIndex() % pool.length]
  if (!p) return null
  return (
    <section className="sf-week" aria-labelledby="week-title">
      <Picture img={p.img} art={p.art} className="shot" />
      <div>
        <h2 id="week-title">ผักเด่นสัปดาห์นี้</h2>
        <p className="big">{p.name}</p>
        {p.desc ? <p>{p.desc}</p> : null}
        <div className="sf-row">
          <a className="sf-btn main" href={telHref(SHOP.phone)}><Phone aria-hidden="true" />โทรสั่ง</a>
          <button type="button" className="sf-btn" aria-haspopup="dialog" onClick={() => onOpen(p.key)}>ดูรูปใหญ่</button>
        </div>
      </div>
    </section>
  )
}

const SHOTS = [
  ['bed2', 'แปลงผักบุ้ง'],
  ['pots-sm', 'ผักในกระถาง'],
  ['chaplu', 'ต้นชะพลู'],
]

export function Garden() {
  return (
    <section className="sf-garden" aria-labelledby="garden-title">
      <h2 id="garden-title">รู้จักสวนยายศรี</h2>
      <p>สวนผักของร้าน ปลูกโดยไม่ใช้ยาฆ่าแมลง สั่งเย็นนี้ ได้ของพรุ่งนี้เช้า</p>
      <ul>
        {SHOTS.map(([file, what]) => (
          <li key={file}>
            <figure>
              <img src={`/garden/${file}.webp`} alt="" loading="lazy" decoding="async" />
              <figcaption>{what}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}

const RECIPES = [
  { veg: 'ผักบุ้ง', title: 'ผักบุ้งไฟแดง', steps: ['หั่นผักบุ้ง ทุบกระเทียมกับพริก', 'ใส่เต้าเจี้ยว ซอสหอยนางรม และน้ำตาลนิดหน่อยบนผัก', 'ตั้งกระทะให้ร้อนจัด ใส่น้ำมัน แล้วผัดเร็วๆ'] },
  { veg: 'กะเพรา', title: 'ผัดกะเพราหมูสับ', steps: ['เจียวกระเทียมกับพริกให้หอม', 'ใส่หมูสับผัดจนสุก ปรุงด้วยซอสหอยนางรมและน้ำปลา', 'ใส่ใบกะเพรา ผัดพอสลดแล้วปิดไฟ'] },
  { veg: 'คะน้า', title: 'คะน้าน้ำมันหอย', steps: ['หั่นคะน้า แยกก้านกับใบ', 'เจียวกระเทียม ใส่ก้านลงผัดก่อน', 'ใส่ใบ ซอสหอยนางรม และน้ำเล็กน้อย ผัดพอสุก'] },
  { veg: 'โหระพา', title: 'ไข่เจียวโหระพา', steps: ['เด็ดใบโหระพา ล้างให้สะอาด', 'ตีไข่กับน้ำปลา แล้วใส่ใบโหระพา', 'ทอดในน้ำมันร้อนจนเหลืองทั้งสองด้าน'] },
]

export function Recipes({ veg }) {
  const list = RECIPES.filter(r => veg.some(p => p.inStock && p.name === r.veg))
  if (!list.length) return null
  return (
    <section className="sf-cook" aria-labelledby="cook-title">
      <h2 id="cook-title">วันนี้ทำอะไรกินดี</h2>
      <p>กดที่ชื่อเมนูเพื่อดูวิธีทำ</p>
      {list.map(r => (
        <details key={r.veg}>
          <summary>{r.title}</summary>
          <ol>{r.steps.map(s => <li key={s}>{s}</li>)}</ol>
          <a className="sf-btn main" href={telHref(SHOP.phone)}><Phone aria-hidden="true" />โทรสั่ง{r.veg}</a>
        </details>
      ))}
    </section>
  )
}
