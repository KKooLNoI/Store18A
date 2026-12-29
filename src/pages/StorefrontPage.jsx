import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'qrcode'
import '@fontsource/mitr/500.css'
import '@fontsource/mitr/700.css'
import '@fontsource/anuphan/400.css'
import '@fontsource/anuphan/600.css'
import '../storefront/storefront.css'
import { GROW_STEPS, MENU_DAYS, WEEK_DAYS } from '../data.js'
import { useStorefrontCatalog } from '../hooks/useStorefrontCatalog.js'
import { SHOP, baht, bangkokNow, nextFoodDay, shopStatus, telHref } from '../storefront/shop.js'
import { splitPrice } from '../storefront/price.js'
import { useBasket } from '../storefront/useBasket.js'
import Stepper from '../storefront/Stepper.jsx'
import OrderSheet from '../storefront/OrderSheet.jsx'
import PromoClip from '../storefront/PromoClip.jsx'
import Sprite from '../storefront/Sprite.jsx'
import { modelFor } from '../storefront/modelFor.js'
import { useScrollMotion } from '../storefront/scrollMotion.js'

const Hero3D = lazy(() => import('../storefront/Hero3D.jsx'))

/* ใช้เฉพาะรูปที่ร้านถ่ายเอง ไม่ใช้รูปสต็อก เพื่อให้ของที่เห็นตรงกับของที่ได้ */
const ownPhoto = url => (url && !url.includes('images.unsplash.com') ? url : null)

const toProduct = (kind, fallbackUnit) => item => ({
  key: `${kind}:${item.id ?? item.name}`,
  kind,
  name: item.name,
  model: kind === 'food' ? 'plate' : modelFor(item.name),
  desc: item.desc,
  img: ownPhoto(item.img),
  spicy: item.spicy ?? 0,
  inStock: item.inStock !== false,
  max: item.stock > 0 ? item.stock : 99,
  ...splitPrice(item, fallbackUnit),
})

const SPICY = ['ไม่เผ็ด', 'เผ็ดน้อย', 'เผ็ดกลาง', 'เผ็ดมาก']

const Wordmark = () => <>ร้านค้าซอย<b>18</b>A</>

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
    QRCode.toDataURL(SHOP.lineUrl, { width: 320, margin: 1, color: { dark: '#2b0b3a' } })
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

  const veg = useMemo(() => veggieList.map(toProduct('veg', 'ชิ้น')), [veggieList])
  const food = useMemo(() => menuItems.map(toProduct('food', 'จาน')), [menuItems])
  const products = useMemo(() => [...veg, ...food], [veg, food])
  const basket = useBasket(products)

  const rootRef = useRef(null)
  useScrollMotion(rootRef)

  // หน้าแรกโชว์ผักที่มีของ ไม่ให้โมเดลซ้ำกัน
  const heroItems = useMemo(() => {
    const ready = veg.filter(v => v.inStock)
    const distinct = ready.filter((v, i) => ready.findIndex(o => o.model === v.model) === i)
    const order = ['tomato', 'corn', 'chili', 'morningglory', 'kale', 'thaibasil', 'lemongrass', 'basil']
    return distinct.sort((a, b) => order.indexOf(a.model) - order.indexOf(b.model)).slice(0, 6)
  }, [veg])

  return (
    <div className={`sf${basket.count ? ' has-basket' : ''}`} ref={rootRef}>
      <a className="sf-skip" href="#veggie">ข้ามไปที่รายการผัก</a>
      <header className="sf-top">
        <a href="#home" className="sf-wordmark"><Wordmark /></a>
        <nav aria-label="เมนูหลัก">
          <a href="#veggie">ผัก</a>
          <a href="#menu">ของกิน</a>
          <a href="#clip">คลิป</a>
          <a href="#contact">แวะร้าน</a>
        </nav>
        <a className="sf-btn line small" href={SHOP.lineUrl} target="_blank" rel="noreferrer">ทัก LINE</a>
      </header>

      <main>
        <section className="sf-hero" id="home">
          <div className="sf-hero-copy">
            <h1><span>จิ้มผัก</span> <span>ลงตะกร้า</span></h1>
            <p className="sf-lead"><span>ผักสวนยายศรี เก็บเช้า</span> <span>ไม่ใช้ยาฆ่าแมลง</span> <span>ส่งฟรีในหมู่บ้าน</span></p>
            <div className="sf-row">
              <a className="sf-btn pink" href="#veggie">ดูผักทั้งหมด</a>
              <span className={`sf-open${status.open ? '' : ' closed'}`}>{status.text}</span>
            </div>
          </div>
          <Suspense fallback={null}>
            <Hero3D items={heroItems} lines={basket.lines} onPick={p => basket.change(p, 1)} />
          </Suspense>
        </section>

        <section className="sf-veg" id="veggie" aria-labelledby="veg-title">
          <div className="sf-in">
            <div className="sf-hd">
              <h2 id="veg-title">ผักวันนี้ สดจัด</h2>
              <p>สั่งเย็นนี้ ได้ของพรุ่งนี้เช้า</p>
            </div>
            <ul className="sf-cards">
              {veg.map(v => (
                <li key={v.key} className={v.inStock ? '' : 'out'}>
                  {v.img ? <img className="sf-photo" src={v.img} alt="" loading="lazy" /> : <Sprite id={v.model} />}
                  <h3>{v.name}</h3>
                  <p className="p"><b>{baht(v.price)}</b> บาท / {v.unit}</p>
                  <Stepper product={v} qty={basket.qtyOf(v.key)} change={basket.change} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sf-food" id="menu" aria-labelledby="food-title">
          <div className="sf-in">
            <div className="sf-food-hd">
              <Sprite id="plate" className="big" />
              <h2 id="food-title">อังคาร พฤหัส มีของกินร้อนๆ</h2>
              <ol className="sf-week" aria-label="วันที่ขายอาหาร">
                {WEEK_DAYS.map(w => (
                  <li key={w.d} className={`${MENU_DAYS.includes(w.d) ? 'on' : ''}${w.d === now.day ? ' today' : ''}`}
                    aria-label={`วัน${w.full} ${MENU_DAYS.includes(w.d) ? 'มีอาหาร' : 'ไม่มีอาหาร'}${w.d === now.day ? ' (วันนี้)' : ''}`}>
                    {w.short}
                  </li>
                ))}
              </ol>
              {foodDay && <p>ตอนนี้รับจองของ<strong>{foodDay.label}</strong> จองผ่าน LINE ได้ตั้งแต่เย็นวันก่อนหน้า ร้านยืนยันออเดอร์ให้ตอนเช้า</p>}
            </div>
            <ul className="sf-menu">
              {food.map(f => (
                <li key={f.key}>
                  {f.img && <img src={f.img} alt="" loading="lazy" />}
                  <div className="t">
                    <h3>{f.name}</h3>
                    <p>{f.desc} <span>{SPICY[Math.min(f.spicy, 3)]}</span></p>
                  </div>
                  <p className="p">{baht(f.price)}<small> บาท</small></p>
                  <Stepper product={f} qty={basket.qtyOf(f.key)} change={basket.change} addLabel="จอง" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <PromoClip />

        <section className="sf-garden" aria-labelledby="garden-title">
          <div className="sf-in">
            <h2 id="garden-title">สวนจริง ไม่จกตา</h2>
            <div className="sf-photos">
              <figure data-tilt=""><img src="/garden/bed2.webp" width="900" height="943" loading="lazy" alt="แปลงผักบุ้งขึ้นเต็มแปลง" /><figcaption>แปลงผักบุ้ง</figcaption></figure>
              <figure data-tilt=""><img src="/garden/chaplu.webp" width="900" height="1071" loading="lazy" alt="ต้นชะพลูใบเขียวมันในกระถาง" /><figcaption>ชะพลู</figcaption></figure>
              <figure data-tilt=""><img src="/garden/bed.webp" width="900" height="771" loading="lazy" alt="แปลงผักริมขวดน้ำพลาสติกที่เอามาทำขอบแปลง" /><figcaption>ขอบแปลงทำจากขวดน้ำเก่า</figcaption></figure>
            </div>
            <details className="sf-grow">
              <summary>อยากปลูกเองบ้าง ดูวิธีของเรา</summary>
              <ol>
                {GROW_STEPS.map(s => <li key={s.title}><strong>{s.title}</strong> {s.text}</li>)}
              </ol>
            </details>
          </div>
        </section>

        <section className="sf-visit" id="contact" aria-labelledby="visit-title">
          <div className="sf-in">
            <div>
              <h2 id="visit-title">แวะมาก็ได้ ให้ไปส่งก็ดี</h2>
              <dl>
                <div><dt>เวลาเปิด</dt><dd>ทุกวัน 05:00–19:00 น.</dd></div>
                <div><dt>โทร</dt><dd><a href={telHref(SHOP.phone)}>{SHOP.phone}</a><br /><a href={telHref(SHOP.phone2)}>{SHOP.phone2}</a></dd></div>
                <div><dt>ส่งของ</dt><dd>ฟรีในหมู่บ้าน ไม่มีขั้นต่ำ</dd></div>
                <div><dt>จ่ายเงิน</dt><dd>เงินสด พร้อมเพย์ หรือสแกน QR</dd></div>
              </dl>
              <div className="sf-row">
                <a className="sf-btn dark" href={SHOP.mapUrl} target="_blank" rel="noreferrer">นำทางด้วย Google Maps</a>
                <a className="sf-btn line" href={SHOP.lineUrl} target="_blank" rel="noreferrer">ทัก LINE ร้าน</a>
              </div>
            </div>
            <LineQr />
          </div>
        </section>
      </main>

      <footer className="sf-foot">
        <div className="sf-in">
          <span className="sf-wordmark"><Wordmark /></span>
          <span>© 2569 ร้านค้าซอย 18A และสวนยายศรี</span>
          <Link to="/pos">สำหรับพนักงาน</Link>
        </div>
      </footer>

      {basket.count > 0 && (
        <button type="button" className="sf-bar" onClick={() => setSheet(true)}>
          <span>ตะกร้า {basket.count} ชิ้น</span>
          <strong>{baht(basket.total)} บาท</strong>
          <span className="go">สั่งเลย</span>
        </button>
      )}
      <OrderSheet open={sheet} onClose={() => setSheet(false)} basket={basket} foodDay={foodDay} />
    </div>
  )
}
