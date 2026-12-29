import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import '@fontsource/k2d/400.css'
import '@fontsource/k2d/600.css'
import '@fontsource/k2d/800.css'
import '../storefront/storefront.css'
import { GROW_STEPS, MENU_DAYS, WEEK_DAYS } from '../data.js'
import { useStorefrontCatalog } from '../hooks/useStorefrontCatalog.js'
import { SHOP, baht, bangkokNow, nextFoodDay, shopStatus, telHref } from '../storefront/shop.js'
import { splitPrice } from '../storefront/price.js'
import { useBasket } from '../storefront/useBasket.js'
import Stepper from '../storefront/Stepper.jsx'
import OrderDraft, { OrderDialog } from '../storefront/OrderDraft.jsx'
import PromoClip from '../storefront/PromoClip.jsx'
import Veggie from '../storefront/Veggie.jsx'
import { castFor } from '../storefront/veggies.js'
import { useMedia } from '../storefront/useMedia.js'

/* ใช้เฉพาะรูปที่ร้านถ่ายเอง ไม่ใช้รูปสต็อก เพื่อให้ของที่เห็นตรงกับของที่ได้ */
const ownPhoto = url => (url && !url.includes('images.unsplash.com') ? url : null)

const toProduct = (kind, fallbackUnit) => item => ({
  key: `${kind}:${item.id ?? item.name}`,
  kind,
  name: item.name,
  cast: castFor(item.name),
  desc: item.desc,
  img: ownPhoto(item.img),
  spicy: item.spicy ?? 0,
  inStock: item.inStock !== false,
  max: item.stock > 0 ? item.stock : 99,
  ...splitPrice(item, fallbackUnit),
})

/* แก๊งหน้าแรก เรียงสูงต่ำสลับกัน */
const GANG = ['tomato', 'morningglory', 'chili', 'kale', 'corn', 'thaibasil']

const SPICY = ['ไม่เผ็ด', 'เผ็ดน้อย', 'เผ็ดกลาง', 'เผ็ดมาก']

function useNow() {
  const [now, setNow] = useState(() => bangkokNow())
  useEffect(() => {
    const id = setInterval(() => setNow(bangkokNow()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now
}

function LineQr() {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let alive = true
    QRCode.toDataURL(SHOP.lineUrl, { width: 320, margin: 1, color: { dark: '#12331f' } })
      .then(url => { if (alive) setSrc(url) })
      .catch(() => {})
    return () => { alive = false }
  }, [])
  if (!src) return null
  return (
    <figure className="sf-qr">
      <img src={src} width="160" height="160" alt="QR code เปิดแชต LINE ของร้าน" />
      <figcaption>สแกนเพื่อเปิดแชต LINE</figcaption>
    </figure>
  )
}

export default function StorefrontPage() {
  const now = useNow()
  const status = shopStatus(now)
  const foodDay = nextFoodDay(now)
  const { veggieList, menuItems } = useStorefrontCatalog()
  const [sheet, setSheet] = useState(false)
  const wide = useMedia('(min-width: 1080px)')

  const veg = useMemo(() => veggieList.map(toProduct('veg', 'ชิ้น')), [veggieList])
  const food = useMemo(() => menuItems.map(toProduct('food', 'จาน')), [menuItems])
  const products = useMemo(() => [...veg, ...food], [veg, food])
  const basket = useBasket(products)

  return (
    <div className={`sf${basket.count ? ' has-order' : ''}`}>
      <a className="sf-skip" href="#veggie">ข้ามไปที่รายการผัก</a>

      <header className="sf-top">
        <a href="#home" className="sf-name">ร้านค้าซอย 18A</a>
        <nav aria-label="เมนูหลัก">
          <a href="#veggie">ผัก</a>
          <a href="#menu">ของกิน</a>
          <a href="#clip">คลิป</a>
          <a href="#contact">แวะร้าน</a>
        </nav>
        <a className="sf-btn line small" href={SHOP.lineUrl} target="_blank" rel="noreferrer">ทัก LINE</a>
      </header>

      <main>
        <div className="sf-shop">
          <div className="sf-aisle">
            <section className="sf-hero" id="home">
              <h1><span>ผักสดยายศรี</span> <span>ส่งถึงบ้าน</span></h1>
              <p className="sf-lead">
                <span>ปลูกหลังบ้าน เก็บตอนเช้า</span> <span>ไม่ใช้ยาฆ่าแมลง</span> <span>ส่งฟรีในหมู่บ้าน</span>
              </p>
              <p className={`sf-open${status.open ? '' : ' closed'}`}>{status.text}</p>
              <div className="sf-gang" aria-hidden="true">
                {GANG.map(id => <Veggie key={id} id={id} />)}
              </div>
            </section>

            <section className="sf-veg" id="veggie" aria-labelledby="veg-title">
              <h2 id="veg-title">วันนี้เอาตัวไหนดี</h2>
              <p className="sf-sub">สั่งเย็นนี้ ได้ของพรุ่งนี้เช้า</p>
              <ul className="sf-stickers">
                {veg.map(v => {
                  const qty = basket.qtyOf(v.key)
                  return (
                    <li key={v.key} className={`${v.inStock ? '' : 'out'}${qty ? ' picked' : ''}`}>
                      {v.img ? <img className="sf-photo" src={v.img} alt="" loading="lazy" /> : <Veggie id={v.cast.id} />}
                      <h3>{v.name}</h3>
                      <p className="q">{v.cast.quip ?? v.desc}</p>
                      <p className="p"><b>{baht(v.price)}</b> บาท/{v.unit}</p>
                      <Stepper product={v} qty={qty} change={basket.change} addLabel="เอา" />
                    </li>
                  )
                })}
              </ul>
            </section>

            <section className="sf-food" id="menu" aria-labelledby="food-title">
              <div className="sf-food-hd">
                <div>
                  <h2 id="food-title">อังคารกับพฤหัส ยายเข้าครัว</h2>
                  <ol className="sf-week" aria-label="วันที่ขายอาหาร">
                    {WEEK_DAYS.map(w => {
                      const on = MENU_DAYS.includes(w.d), today = w.d === now.day
                      return (
                        <li key={w.d} className={`${on ? 'on' : ''}${today ? ' today' : ''}`}
                          aria-label={`วัน${w.full} ${on ? 'มีอาหาร' : 'ไม่มีอาหาร'}${today ? ' (วันนี้)' : ''}`}>
                          {w.short}
                        </li>
                      )
                    })}
                  </ol>
                  {foodDay ? <p>ตอนนี้รับจองของ<strong>{foodDay.label}</strong> ร้านยืนยันออเดอร์ให้ตอนเช้า</p> : null}
                </div>
                <Veggie id="egg" />
              </div>
              <ul className="sf-menu">
                {food.map(f => (
                  <li key={f.key}>
                    {f.img ? <img src={f.img} alt="" loading="lazy" /> : null}
                    <div className="t">
                      <h3>{f.name}</h3>
                      <p>{f.desc} <span>{SPICY[Math.min(f.spicy, 3)]}</span></p>
                    </div>
                    <p className="p"><b>{baht(f.price)}</b> บาท</p>
                    <Stepper product={f} qty={basket.qtyOf(f.key)} change={basket.change} addLabel="จอง" />
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {wide ? (
            <aside className="sf-side" aria-labelledby="side-title">
              <OrderDraft basket={basket} foodDay={foodDay} titleId="side-title" />
            </aside>
          ) : null}
        </div>

        <PromoClip />

        <section className="sf-garden" aria-labelledby="garden-title">
          <div className="sf-in">
            <h2 id="garden-title">บ้านของแก๊งผัก</h2>
            <p className="sf-sub">สวนหลังบ้านยายศรี ขอบแปลงทำจากขวดน้ำใช้แล้ว</p>
          </div>
          <div className="sf-photos">
            <img src="/garden/bed2.webp" width="900" height="943" loading="lazy" alt="แปลงผักบุ้งขึ้นเต็มแปลง" />
            <img src="/garden/bed.webp" width="900" height="771" loading="lazy" alt="แปลงผักที่ใช้ขวดน้ำพลาสติกคว่ำเรียงเป็นขอบแปลง" />
            <img src="/garden/chaplu.webp" width="900" height="1071" loading="lazy" alt="ต้นชะพลูใบเขียวมันในกระถาง" />
          </div>
          <div className="sf-in">
            <details>
              <summary>อยากปลูกเองบ้าง ดู 5 ขั้นตอน</summary>
              <ol>{GROW_STEPS.map(s => <li key={s.title}><strong>{s.title}</strong> {s.text}</li>)}</ol>
            </details>
          </div>
        </section>

        <section className="sf-visit" id="contact" aria-labelledby="visit-title">
          <div className="sf-in">
            <div>
              <h2 id="visit-title">แวะมาก็ได้ ให้ไปส่งก็ดี</h2>
              <dl>
                <div><dt>เปิด</dt><dd>ทุกวัน 05:00–19:00 น.</dd></div>
                <div><dt>โทร</dt><dd><a href={telHref(SHOP.phone)}>{SHOP.phone}</a> <a href={telHref(SHOP.phone2)}>{SHOP.phone2}</a></dd></div>
                <div><dt>ส่ง</dt><dd>ฟรีในหมู่บ้าน ไม่มีขั้นต่ำ</dd></div>
                <div><dt>จ่าย</dt><dd>เงินสด พร้อมเพย์ หรือสแกน QR</dd></div>
              </dl>
              <div className="sf-row">
                <a className="sf-btn yellow" href={SHOP.mapUrl} target="_blank" rel="noreferrer">เปิดแผนที่ร้าน</a>
                <a className="sf-btn line" href={SHOP.lineUrl} target="_blank" rel="noreferrer">ทัก LINE</a>
              </div>
            </div>
            <LineQr />
          </div>
        </section>
      </main>

      <footer className="sf-foot">
        <span>© 2569 ร้านค้าซอย 18A และสวนยายศรี</span>
        <Link to="/pos">สำหรับพนักงาน</Link>
      </footer>

      <p className="sf-sr" role="status">{basket.count ? `ในออเดอร์มี ${basket.count} ชิ้น รวม ${baht(basket.total)} บาท` : ''}</p>
      {!wide && basket.count > 0 ? (
        <button type="button" className="sf-bar" onClick={() => setSheet(true)}>
          <span>{basket.count} ชิ้น <b>{baht(basket.total)} บาท</b></span>
          <span className="go">ดูออเดอร์</span>
        </button>
      ) : null}
      {!wide ? <OrderDialog open={sheet} onClose={() => setSheet(false)} basket={basket} foodDay={foodDay} /> : null}
    </div>
  )
}
