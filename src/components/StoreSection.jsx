import { useMemo, useState } from 'react'
import { STORE_PRODUCTS } from '../data.js'
import { useScrollReveal } from '../hooks/useScrollReveal.js'
import ProductImage from './ProductImage.jsx'
import './StoreSection.css'

const CAT_LABELS = {
  staple: '🍚 ข้าว-แป้ง',
  instant: '🍜 บะหมี่',
  drink: '🧃 เครื่องดื่ม',
  seasoning: '🧂 เครื่องปรุง',
  household: '🧴 ของใช้',
  snack: '🍭 ขนม',
  'เครื่องดื่ม': '🧃 เครื่องดื่ม',
  'อาหาร': '🍜 อาหาร',
  'ขนมปัง': '🍞 ขนมปัง',
  'ผลไม้': '🍎 ผลไม้',
  'ขนมขบเคี้ยว': '🍿 ขนมขบเคี้ยว',
  'ของใช้': '🧴 ของใช้',
  'อื่นๆ': '🏪 อื่นๆ',
}

const TAG_LABEL = { bestseller: '🔥 ขายดี', sale10: '💥 ลด 10%' }
const TAG_COLOR = { bestseller: 'tag-hot', sale10: 'tag-sale' }

function ProductCard({ p, delay }) {
  const { ref, visible } = useScrollReveal(0.01)
  const outOfStock = p.inStock === false
  return (
    <div
      ref={ref}
      className={`prod-card reveal${visible ? ' visible' : ''}${outOfStock ? ' is-out' : ''}`}
      style={{ transitionDelay: `${delay * 65}ms` }}
    >
      {p.tag && (
        <div className={`prod-tag ${TAG_COLOR[p.tag] || 'tag-hot'}`}>
          {TAG_LABEL[p.tag] || p.tag}
        </div>
      )}
      {outOfStock && <div className="prod-out-badge">หมดชั่วคราว</div>}
      <div
        className="prod-thumb"
        style={{ background: `linear-gradient(135deg,${p.color || '#dcfce7,#bbf7d0'})` }}
      >
        <ProductImage
          src={p.img}
          alt={p.name}
          emoji={p.emoji || '🏪'}
          imgClassName="prod-img"
          emojiClassName="prod-emoji"
        />
      </div>
      <div className="prod-body">
        <div className="prod-name">{p.name}</div>
        <div className="prod-meta">
          <span className="prod-unit">{p.unit}</span>
          {p.price && <span className="prod-price">{p.price}</span>}
        </div>
      </div>
    </div>
  )
}

export default function StoreSection({ products }) {
  const list = products && products.length > 0 ? products : STORE_PRODUCTS
  const [cat, setCat] = useState('all')
  const { ref: hdRef, visible: hdVis } = useScrollReveal()

  const categories = useMemo(() => {
    const seen = []
    for (const p of list) {
      const k = p.cat || 'อื่นๆ'
      if (!seen.includes(k)) seen.push(k)
    }
    return [
      { key: 'all', label: 'ทั้งหมด', count: list.length },
      ...seen.map(key => ({
        key,
        label: CAT_LABELS[key] || `📦 ${key}`,
        count: list.filter(p => (p.cat || 'อื่นๆ') === key).length,
      })),
    ]
  }, [list])

  const activeCat = categories.some(c => c.key === cat) ? cat : 'all'
  const filtered = activeCat === 'all'
    ? list
    : list.filter(p => (p.cat || 'อื่นๆ') === activeCat)

  return (
    <section className="store-section" id="store">
      <div className="wrap">
        {/* Header */}
        <div ref={hdRef} className={`store-hd reveal${hdVis ? ' visible' : ''}`}>
          <div>
            <div className="section-eyebrow">ร้านค้าซอย 18A</div>
            <h2 className="section-heading">สินค้าครบ ราคาเป็นมิตร</h2>
            <p className="section-lead">
              อุปโภคบริโภคคุณภาพดีราคาย่อมเยา<br />
              จัดส่งถึงบ้านในหมู่บ้านไม่มีขั้นต่ำ
            </p>
          </div>
          <a href="#contact" className="btn btn-solid store-cta-btn">
            📞 สั่งซื้อสินค้า
          </a>
        </div>

        {/* Category Tabs */}
        <div className="cat-bar">
          {categories.map(c => (
            <button
              key={c.key}
              className={`cat-btn${activeCat === c.key ? ' active' : ''}`}
              onClick={() => setCat(c.key)}
            >
              {c.label}
              {activeCat === c.key && (
                <span className="cat-count">{c.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="prod-grid">
          {filtered.map((p, i) => (
            <ProductCard key={p.id || p.name} p={p} delay={i % 4} />
          ))}
        </div>
      </div>
    </section>
  )
}
