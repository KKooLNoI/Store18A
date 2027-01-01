import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { House, LayoutGrid, MapPin, MessageCircle, Search, ShoppingCart } from 'lucide-react'
import '@fontsource/prompt/400.css'
import '@fontsource/prompt/500.css'
import '@fontsource/prompt/600.css'
import '../storefront/storefront.css'
import { useStorefrontCatalog } from '../hooks/useStorefrontCatalog.js'
import { SHOP, baht, bangkokNow, nextFoodDay, shopStatus, telHref } from '../storefront/shop.js'
import { splitPrice } from '../storefront/price.js'
import { artFor } from '../storefront/goods.js'
import { PHOTO_CREDITS, photoFor } from '../storefront/photos.js'
import { useBasket } from '../storefront/useBasket.js'
import ProductCard, { Art, Picture } from '../storefront/ProductCard.jsx'
import CartDrawer from '../storefront/CartDrawer.jsx'
import PromoClip from '../storefront/PromoClip.jsx'

/* ลำดับรูป: รูปที่ร้านใส่ใน POS > รูปถ่ายใน photos.js > ภาพวาด */
const ownPhoto = url => (url && !url.includes('images.unsplash.com') ? url : null)

/* หมวดของชำในข้อมูลตัวอย่าง ส่วนหมวดจาก POS เป็นชื่อไทยอยู่แล้ว */
const CATS = { staple: 'ข้าวและไข่', instant: 'อาหารแห้ง', drink: 'เครื่องดื่ม', seasoning: 'เครื่องปรุง', household: 'ของใช้ในบ้าน', snack: 'ขนม' }
const VEG = 'ผักสด', FOOD = 'อาหารปรุงสด', STORE = 'ของชำและของใช้'

const toProduct = (kind, fallbackUnit) => item => ({
  key: `${kind}:${item.id ?? item.name}`,
  kind,
  name: item.name,
  desc: item.desc ?? '',
  cat: kind === 'veg' ? VEG : kind === 'food' ? FOOD : CATS[item.cat] ?? item.cat,
  img: ownPhoto(item.img) ?? photoFor(item.name),
  art: artFor(kind, item.name),
  inStock: item.inStock !== false,
  max: item.stock > 0 ? item.stock : 99,
  ...splitPrice(item, item.unit || fallbackUnit),
})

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
    QRCode.toDataURL(SHOP.lineUrl, { width: 320, margin: 1, color: { dark: '#1d2b22' } })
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
  const { veggieList, menuItems, storeProducts } = useStorefrontCatalog()
  const [cartOpen, setCartOpen] = useState(false)
  const [query, setQuery] = useState('')
  // หมวดอยู่ใน URL ปุ่มย้อนกลับของมือถือจึงพากลับหน้าแรกได้เหมือนแอป
  const [params, setParams] = useSearchParams()

  const products = useMemo(() => [
    ...veggieList.map(toProduct('veg', 'ชิ้น')),
    ...menuItems.map(toProduct('food', 'จาน')),
    ...storeProducts.map(toProduct('store', 'ชิ้น')),
  ], [veggieList, menuItems, storeProducts])
  const cats = useMemo(() => {
    const first = new Map()
    products.forEach(p => { if (!first.has(p.cat)) first.set(p.cat, p) })
    return [...first].map(([name, p]) => ({ name, img: p.img, art: p.art, kind: p.kind }))
  }, [products])
  const basket = useBasket(products)

  const inCat = c => products.filter(p => (c === STORE ? p.kind === 'store' : p.cat === c))
  const asked = params.get('cat')
  const cat = asked && inCat(asked).length ? asked : null
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const found = words.length
    ? products.filter(p => words.every(w => `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(w)))
    : null
  const home = !found && !cat

  // เลื่อนแถบหมวดให้เห็นหมวดที่เลือก
  const tabsRef = useRef(null)
  useEffect(() => {
    const bar = tabsRef.current, tab = bar?.querySelector('[aria-pressed=true]')
    if (tab) bar.scrollLeft = tab.offsetLeft - bar.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2
  }, [cat, home])

  const go = c => {
    setQuery('')
    setParams(c ? { cat: c } : {})
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const note = c => (c === FOOD && foodDay ? `ทำเฉพาะวันอังคารและพฤหัสบดี ตอนนี้รับจองของ${foodDay.label}`
    : c === VEG ? 'สั่งเย็นนี้ ได้ของพรุ่งนี้เช้า ไม่ใช้ยาฆ่าแมลง' : null)
  const card = p => <ProductCard key={p.key} as={home ? 'h3' : 'h2'} product={p} qty={basket.qtyOf(p.key)} change={basket.change} foodDay={foodDay} />
  const artOf = (kind, i = 0) => products.filter(p => p.kind === kind)[i]?.art ?? ''

  return (
    <div className="sf">
      <a className="sf-skip" href="#shop">ข้ามไปที่รายการสินค้า</a>

      <header className="sf-top">
        <div className="sf-in">
          <div className="sf-brand">
            <button type="button" className="sf-name" onClick={() => go(null)}>ร้านค้าซอย 18A</button>
            <span>{status.text}</span>
          </div>
          <form className="sf-search" role="search" onSubmit={e => { e.preventDefault(); document.activeElement?.blur() }}>
            <Search size={20} aria-hidden="true" />
            <input type="search" value={query} onChange={e => setQuery(e.target.value)}
              placeholder="ค้นหาสินค้า เช่น ผักบุ้ง ไข่ไก่" aria-label="ค้นหาสินค้า" />
          </form>
          <button type="button" className="sf-cart" onClick={() => setCartOpen(true)}
            aria-label={`ตะกร้า มี ${basket.count} ชิ้น`}>
            <ShoppingCart size={24} aria-hidden="true" />
            <span>{basket.count ? `${baht(basket.total)} บาท` : 'ตะกร้า'}</span>
            {basket.count ? <b className="n">{basket.count}</b> : null}
          </button>
        </div>
      </header>

      <main id="shop">
        {home ? (
          <>
            <section className="sf-promos" aria-label="แนะนำจากร้าน">
              <div className="sf-promo green">
                <div>
                  <h1><span>ผักสดและของใช้ในบ้าน</span> <span>ส่งฟรีในหมู่บ้าน</span></h1>
                  <button type="button" className="sf-btn" onClick={() => go(VEG)}>ดูผักสด</button>
                </div>
                <Art svg={artOf('veg')} className="a" /><Art svg={artOf('veg', 5)} className="b" />
              </div>
              <div className="sf-promo orange">
                <div>
                  <h2><span>อาหารปรุงสด</span> <span>ทุกวันอังคารและพฤหัส</span></h2>
                  <button type="button" className="sf-btn" onClick={() => go(FOOD)}>จองเมนู</button>
                </div>
                <Art svg={artOf('food')} className="c" />
              </div>
              <div className="sf-promo photo">
                <img src="/garden/bed2.webp" width="900" height="943" alt="แปลงผักบุ้งในสวนยายศรี" />
                <div>
                  <h2><span>ผักจากสวนยายศรี</span> <span>เก็บตอนเช้า</span></h2>
                  <a className="sf-btn" href="#clip">ดูคลิปร้าน</a>
                </div>
              </div>
            </section>

            <div className="sf-in">
              <section id="cats" aria-labelledby="cats-title">
                <h2 id="cats-title">หมวดสินค้า</h2>
                <ul className="sf-icons">
                  {cats.map(c => (
                    <li key={c.name}>
                      <button type="button" onClick={() => go(c.name)}>
                        <Picture img={c.img} art={c.art} className={`ic ${c.kind}`} />
                        {c.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>

              {[VEG, FOOD, STORE].map(c => {
                const items = inCat(c)
                return items.length ? (
                  <section key={c} className="sf-group">
                    <div className="sf-hd">
                      <h2>{c}</h2>
                      <button type="button" className="sf-text" onClick={() => go(c)} aria-label={`ดูทั้งหมด ${c}`}>ดูทั้งหมด</button>
                    </div>
                    {note(c) ? <p className="sf-sub">{note(c)}</p> : null}
                    <ul className="sf-rail" tabIndex={0} aria-label={`${c} เลื่อนดูทางข้างได้`}>{items.map(card)}</ul>
                  </section>
                ) : null
              })}
            </div>
          </>
        ) : (
          <>
            <nav className="sf-tabs" aria-label="หมวดสินค้า">
              <div className="sf-in" ref={tabsRef}>
                <button type="button" aria-pressed={false} onClick={() => go(null)}>หน้าแรก</button>
                {cats.map(c => (
                  <button key={c.name} type="button" aria-pressed={cat === c.name && !found} onClick={() => go(c.name)}>{c.name}</button>
                ))}
              </div>
            </nav>
            <div className="sf-in sf-list">
              <h1>{found ? `ผลการค้นหา “${query.trim()}”` : cat}</h1>
              {!found && note(cat) ? <p className="sf-sub">{note(cat)}</p> : null}
              {(found ?? inCat(cat)).length ? (
                <ul className="sf-grid">{(found ?? inCat(cat)).map(card)}</ul>
              ) : (
                <div className="sf-none">
                  <p>ไม่พบสินค้านี้ ลองใช้คำสั้นลง หรือทัก LINE ถามร้านได้เลย</p>
                  <button type="button" className="sf-btn main" onClick={() => go(null)}>กลับหน้าแรก</button>
                </div>
              )}
            </div>
          </>
        )}

        {home ? (<>
        <section className="sf-how" aria-labelledby="how-title">
          <div className="sf-in">
            <h2 id="how-title">วิธีสั่งซื้อ</h2>
            <ol>
              <li><strong>เลือกสินค้า</strong> กด + ที่สินค้าที่ต้องการ</li>
              <li><strong>ส่งออเดอร์ทาง LINE</strong> เว็บคัดลอกรายการให้ นำไปวางในแชตร้าน</li>
              <li><strong>รอรับของ</strong> ร้านยืนยันแล้วส่งฟรีในหมู่บ้าน จ่ายเงินสด พร้อมเพย์ หรือสแกน QR</li>
            </ol>
          </div>
        </section>

        <PromoClip />
        </>) : null}
      </main>

      <footer className="sf-foot" id="contact">
        <div className="sf-in">
          <div>
            <h2>ร้านค้าซอย 18A</h2>
            <p>เปิดทุกวัน 05:00–19:00 น.</p>
            <p>โทร <a href={telHref(SHOP.phone)}>{SHOP.phone}</a> <a href={telHref(SHOP.phone2)}>{SHOP.phone2}</a></p>
            <div className="sf-row">
              <a className="sf-btn line" href={SHOP.lineUrl} target="_blank" rel="noreferrer">ทัก LINE ร้าน</a>
              <a className="sf-btn" href={SHOP.mapUrl} target="_blank" rel="noreferrer">เปิดแผนที่ร้าน</a>
            </div>
          </div>
          <LineQr />
          {PHOTO_CREDITS.length ? (
            <details className="sf-credits">
              <summary>ที่มาของรูปสินค้า</summary>
              <p>รูปสินค้าเป็นภาพประกอบ ของจริงอาจต่างจากรูป</p>
              <ul>
                {PHOTO_CREDITS.map(c => (
                  <li key={c.page}>{c.what}: <a href={c.page} target="_blank" rel="noreferrer">{c.by}</a> (<a href={c.licurl} target="_blank" rel="noreferrer">{c.lic}</a>) ครอปและย่อขนาด</li>
                ))}
              </ul>
            </details>
          ) : null}
          <p className="end"><span>© 2569 ร้านค้าซอย 18A และสวนยายศรี</span> <Link to="/pos">สำหรับพนักงาน</Link></p>
        </div>
      </footer>

      <p className="sf-sr" role="status">{basket.count ? `ในตะกร้ามี ${basket.count} ชิ้น รวม ${baht(basket.total)} บาท` : ''}</p>
      <nav className="sf-dock" aria-label="เมนูหลัก">
        <button type="button" aria-current={home ? 'page' : undefined} onClick={() => go(null)}><House aria-hidden="true" />หน้าแรก</button>
        <button type="button" aria-current={cat && !found ? 'page' : undefined} onClick={() => go(VEG)}><LayoutGrid aria-hidden="true" />สินค้า</button>
        <button type="button" onClick={() => setCartOpen(true)} aria-label={`ตะกร้า มี ${basket.count} ชิ้น`}>
          <ShoppingCart aria-hidden="true" />ตะกร้า{basket.count ? <b className="n">{basket.count}</b> : null}
        </button>
        <a href={SHOP.lineUrl} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" />LINE</a>
        <a href="#contact"><MapPin aria-hidden="true" />ร้านเรา</a>
      </nav>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} basket={basket} foodDay={foodDay} />
    </div>
  )
}
