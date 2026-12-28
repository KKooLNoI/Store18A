import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Search,
  ScanBarcode,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Tag,
  X,
  Zap,
} from 'lucide-react'
import { formatBaht } from '../lib/promptpay.js'
import ProductImage from '../components/ProductImage.jsx'
import BarcodeScannerModal from './BarcodeScannerModal.jsx'
import CheckoutModal from './CheckoutModal.jsx'

const SECTION_TABS = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'store', label: '🏪 ร้านของชำ' },
  { key: 'veggie', label: '🥬 ผักสวนยายศรี' },
  { key: 'menu', label: '🍛 เมนู อ.-พฤ.' },
]

export default function CashierView({
  products,
  settings,
  cashierName,
  onCompleteSale,
  onNotify,
}) {
  const [search, setSearch] = useState('')
  const [section, setSection] = useState('all')
  const [category, setCategory] = useState('all')
  const [cart, setCart] = useState([])
  const [discountInput, setDiscountInput] = useState('')
  const [showScanner, setShowScanner] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [mobileCartOpen, setMobileCartOpen] = useState(false)

  // Quick custom item modal state
  const [showQuickItem, setShowQuickItem] = useState(false)
  const [quickName, setQuickName] = useState('')
  const [quickPrice, setQuickPrice] = useState('')

  const searchRef = useRef(null)
  const usbBufferRef = useRef('')
  const usbTimerRef = useRef(null)

  const activeProducts = useMemo(
    () => products.filter(p => p.is_active !== false),
    [products]
  )

  const categories = useMemo(() => {
    const scoped =
      section === 'all'
        ? activeProducts
        : activeProducts.filter(p => (p.section || 'store') === section)
    const set = new Set()
    scoped.forEach(p => set.add(p.category || 'อื่นๆ'))
    return ['all', ...Array.from(set)]
  }, [activeProducts, section])

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return activeProducts.filter(p => {
      if (section !== 'all' && (p.section || 'store') !== section) return false
      if (category !== 'all' && (p.category || 'อื่นๆ') !== category) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      )
    })
  }, [activeProducts, section, category, search])

  const addToCart = useCallback(product => {
    setCart(prev => {
      const key = product.id != null ? `p-${product.id}` : `c-${product.name}-${product.price}`
      const existing = prev.find(it => it.key === key)
      if (existing) {
        return prev.map(it => (it.key === key ? { ...it, qty: it.qty + 1 } : it))
      }
      return [
        ...prev,
        {
          key,
          product_id: product.id ?? null,
          name: product.name,
          unit: product.unit || '',
          price: Number(product.price || 0),
          image_url: product.image_url || '',
          emoji: product.emoji || '🏪',
          qty: 1,
        },
      ]
    })
  }, [])

  const handleBarcodeLookup = useCallback(
    rawCode => {
      const code = String(rawCode || '').trim()
      if (!code) return false
      const matched = activeProducts.find(
        p => p.barcode && p.barcode.trim().toLowerCase() === code.toLowerCase()
      )
      if (matched) {
        addToCart(matched)
        onNotify(`เพิ่ม "${matched.name}" (${formatBaht(matched.price)}) ลงตะกร้าแล้ว`, 'success')
        return true
      }
      onNotify(`ไม่พบสินค้าบาร์โค้ด: ${code}`, 'warn')
      return false
    },
    [activeProducts, addToCart, onNotify]
  )

  // USB / Bluetooth hardware barcode scanner + keyboard shortcuts (F2, F9)
  useEffect(() => {
    function onKeyDown(e) {
      if (showCheckout || showScanner || showQuickItem) return

      if (e.key === 'F2') {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
        return
      }
      if (e.key === 'F9' && cart.length > 0) {
        e.preventDefault()
        setShowCheckout(true)
        return
      }

      // Skip global USB capture if user is typing in an input/textarea
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === 'Enter' && usbBufferRef.current.length >= 4) {
        e.preventDefault()
        const code = usbBufferRef.current
        usbBufferRef.current = ''
        handleBarcodeLookup(code)
        return
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        usbBufferRef.current += e.key
        clearTimeout(usbTimerRef.current)
        usbTimerRef.current = setTimeout(() => {
          usbBufferRef.current = ''
        }, 180)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      clearTimeout(usbTimerRef.current)
    }
  }, [cart.length, handleBarcodeLookup, showCheckout, showQuickItem, showScanner])

  function handleSearchKeyDown(e) {
    if (e.key !== 'Enter') return
    const q = search.trim()
    if (!q) return
    // Exact barcode match first
    const exact = activeProducts.find(
      p => p.barcode && p.barcode.trim().toLowerCase() === q.toLowerCase()
    )
    if (exact) {
      e.preventDefault()
      addToCart(exact)
      setSearch('')
      onNotify(`เพิ่ม "${exact.name}" ลงตะกร้าแล้ว`, 'success')
      return
    }
    // Single search result shortcut
    if (filteredProducts.length === 1) {
      e.preventDefault()
      addToCart(filteredProducts[0])
      setSearch('')
    }
  }

  function updateQty(key, delta) {
    setCart(prev =>
      prev
        .map(it => (it.key === key ? { ...it, qty: it.qty + delta } : it))
        .filter(it => it.qty > 0)
    )
  }

  function removeItem(key) {
    setCart(prev => prev.filter(it => it.key !== key))
  }

  function clearCart() {
    setCart([])
    setDiscountInput('')
  }

  function handleAddQuickItem(e) {
    e.preventDefault()
    const name = quickName.trim() || 'สินค้าทั่วไป'
    const price = Number(quickPrice)
    if (!Number.isFinite(price) || price <= 0) return
    addToCart({
      id: null,
      name,
      price,
      unit: 'รายการ',
      emoji: '⚡',
    })
    setQuickName('')
    setQuickPrice('')
    setShowQuickItem(false)
    onNotify(`เพิ่มรายการด่วน "${name}" (${formatBaht(price)})`, 'success')
  }

  const cartQtyMap = useMemo(() => {
    const m = new Map()
    cart.forEach(it => {
      if (it.product_id != null) m.set(it.product_id, it.qty)
    })
    return m
  }, [cart])

  const totalItems = cart.reduce((s, it) => s + it.qty, 0)
  const subtotal = cart.reduce((s, it) => s + it.price * it.qty, 0)
  const discount = Math.min(Math.max(Number(discountInput || 0), 0), subtotal)
  const total = Math.max(subtotal - discount, 0)

  async function handleCheckoutConfirm({ paymentMethod, cashGiven, note }) {
    setSubmitting(true)
    try {
      await onCompleteSale({
        items: cart.map(it => ({
          product_id: it.product_id,
          name: it.name,
          unit: it.unit,
          price: it.price,
          qty: it.qty,
          image_url: it.image_url,
        })),
        paymentMethod,
        cashGiven,
        discount,
        note,
        cashierName,
      })
      clearCart()
      setShowCheckout(false)
      setMobileCartOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pos-cashier">
      {/* Left: Catalog & Scanner */}
      <div className="pos-catalog-pane">
        <div className="pos-toolbar">
          <div className="pos-search-box">
            <Search size={18} />
            <input
              ref={searchRef}
              type="text"
              placeholder="ค้นหาชื่อสินค้า หรือยิงบาร์โค้ด... (F2)"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            {search && (
              <button type="button" className="pos-clear-input" onClick={() => setSearch('')}>
                <X size={15} />
              </button>
            )}
          </div>

          <button
            type="button"
            className="pos-btn pos-btn-accent"
            onClick={() => setShowScanner(true)}
            title="สแกนบาร์โค้ดด้วยกล้อง"
          >
            <ScanBarcode size={18} />
            <span>สแกนกล้อง</span>
          </button>

          <button
            type="button"
            className="pos-btn pos-btn-secondary"
            onClick={() => setShowQuickItem(true)}
            title="คิดเงินสินค้านอกรายการ"
          >
            <Zap size={17} />
            <span>รายการด่วน</span>
          </button>
        </div>

        {/* Section Tabs */}
        <div className="pos-filter-row">
          <div className="pos-pill-group">
            {SECTION_TABS.map(tab => (
              <button
                key={tab.key}
                type="button"
                className={`pos-pill${section === tab.key ? ' active' : ''}`}
                onClick={() => {
                  setSection(tab.key)
                  setCategory('all')
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {categories.length > 2 && (
            <div className="pos-pill-group sub">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`pos-pill small${category === cat ? ' active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === 'all' ? 'ทุกหมวด' : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="pos-empty-box">
            <div className="pos-empty-emoji">🔍</div>
            <div>ไม่พบสินค้าที่ตรงกับคำค้นหา</div>
          </div>
        ) : (
          <div className="pos-prod-grid">
            {filteredProducts.map(p => {
              const inCartQty = cartQtyMap.get(p.id) || 0
              const lowThreshold = Number(p.low_stock_threshold ?? 5)
              const isOut = Number(p.stock) <= 0
              const isLow = !isOut && Number(p.stock) <= lowThreshold
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`pos-prod-tile${inCartQty > 0 ? ' in-cart' : ''}${isOut ? ' out' : ''}`}
                  onClick={() => addToCart(p)}
                >
                  {inCartQty > 0 && <span className="tile-qty-badge">{inCartQty}</span>}
                  <div
                    className="tile-thumb"
                    style={{ background: `linear-gradient(135deg,${p.color || '#dcfce7,#bbf7d0'})` }}
                  >
                    <ProductImage
                      src={p.image_url}
                      alt={p.name}
                      emoji={p.emoji || '🏪'}
                      emojiClassName="tile-emoji"
                    />
                    <span className={`tile-stock${isOut ? ' out' : isLow ? ' low' : ''}`}>
                      {isOut ? 'หมด' : `คงเหลือ ${p.stock}`}
                    </span>
                  </div>
                  <div className="tile-body">
                    <div className="tile-name">{p.name}</div>
                    <div className="tile-bottom">
                      <span className="tile-unit">{p.unit || p.category}</span>
                      <span className="tile-price">{formatBaht(p.price)}</span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Right: Cart Panel */}
      <aside className={`pos-cart-pane${mobileCartOpen ? ' open' : ''}`}>
        <div className="pos-cart-hd">
          <div className="pos-cart-title">
            <ShoppingCart size={19} />
            <span>ตะกร้าสินค้า</span>
            {totalItems > 0 && <span className="pos-badge-count">{totalItems}</span>}
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {cart.length > 0 && (
              <button type="button" className="pos-text-btn danger" onClick={clearCart}>
                ล้างตะกร้า
              </button>
            )}
            <button
              type="button"
              className="pos-icon-btn mobile-only"
              onClick={() => setMobileCartOpen(false)}
              aria-label="ปิดตะกร้า"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="pos-cart-list">
          {cart.length === 0 ? (
            <div className="pos-cart-empty">
              <div className="pos-empty-emoji">🛒</div>
              <p>แตะสินค้าหรือยิงบาร์โค้ดเพื่อเริ่มขาย</p>
              <span className="pos-kbd-hint">คีย์ลัด: F2 ค้นหา · F9 ชำระเงิน</span>
            </div>
          ) : (
            cart.map(it => (
              <div key={it.key} className="pos-cart-item">
                <div className="pci-info">
                  <div className="pci-name">{it.name}</div>
                  <div className="pci-unit-price">
                    {formatBaht(it.price)} {it.unit ? `/ ${it.unit}` : ''}
                  </div>
                </div>
                <div className="pci-controls">
                  <button
                    type="button"
                    className="pci-qty-btn"
                    onClick={() => updateQty(it.key, -1)}
                    aria-label="ลดจำนวน"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="pci-qty">{it.qty}</span>
                  <button
                    type="button"
                    className="pci-qty-btn"
                    onClick={() => updateQty(it.key, 1)}
                    aria-label="เพิ่มจำนวน"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <div className="pci-subtotal">{formatBaht(it.price * it.qty)}</div>
                <button
                  type="button"
                  className="pci-del"
                  onClick={() => removeItem(it.key)}
                  aria-label="ลบรายการ"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pos-cart-ft">
          <div className="pos-discount-row">
            <label>
              <Tag size={14} />
              <span>ส่วนลด (บาท)</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder="0"
              value={discountInput}
              onChange={e => setDiscountInput(e.target.value)}
              disabled={cart.length === 0}
            />
          </div>

          <div className="pos-summary-lines">
            <div>
              <span>รวมย่อย ({totalItems} ชิ้น)</span>
              <span>{formatBaht(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="disc">
                <span>ส่วนลด</span>
                <span>-{formatBaht(discount)}</span>
              </div>
            )}
            <div className="grand">
              <span>ยอดสุทธิ</span>
              <span>{formatBaht(total)}</span>
            </div>
          </div>

          <button
            type="button"
            className="pos-btn pos-btn-primary pos-pay-btn"
            disabled={cart.length === 0}
            onClick={() => setShowCheckout(true)}
          >
            ชำระเงิน {formatBaht(total)} (F9)
          </button>
        </div>
      </aside>

      {/* Mobile Floating Cart Bar */}
      {totalItems > 0 && !mobileCartOpen && (
        <button
          type="button"
          className="pos-mobile-cart-bar"
          onClick={() => setMobileCartOpen(true)}
        >
          <span className="mcb-left">
            <ShoppingCart size={18} />
            <span>{totalItems} ชิ้นในตะกร้า</span>
          </span>
          <strong className="mcb-right">คิดเงิน {formatBaht(total)} →</strong>
        </button>
      )}

      {/* Camera Barcode Scanner */}
      {showScanner && (
        <BarcodeScannerModal
          onClose={() => setShowScanner(false)}
          onDetected={code => {
            setShowScanner(false)
            handleBarcodeLookup(code)
          }}
        />
      )}

      {/* Quick Custom Item Modal */}
      {showQuickItem && (
        <div className="pos-modal-backdrop" onClick={() => setShowQuickItem(false)}>
          <div className="pos-modal pos-small-modal" onClick={e => e.stopPropagation()}>
            <div className="pos-modal-hd">
              <div className="pos-modal-title">
                <Zap size={18} />
                <span>เพิ่มรายการขายด่วน</span>
              </div>
              <button type="button" className="pos-icon-btn" onClick={() => setShowQuickItem(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddQuickItem} className="pos-modal-body">
              <label className="pos-field">
                <span>ชื่อรายการ</span>
                <input
                  type="text"
                  placeholder="เช่น ผักชั่งกิโล, น้ำแข็งถุง, ของชำทั่วไป"
                  value={quickName}
                  onChange={e => setQuickName(e.target.value)}
                  autoFocus
                />
              </label>
              <label className="pos-field" style={{ marginTop: 12 }}>
                <span>ราคา (บาท) *</span>
                <input
                  type="number"
                  min="0.01"
                  step="any"
                  required
                  placeholder="0"
                  value={quickPrice}
                  onChange={e => setQuickPrice(e.target.value)}
                />
              </label>
              <div className="pos-modal-ft" style={{ padding: '16px 0 0' }}>
                <button type="button" className="pos-btn pos-btn-secondary" onClick={() => setShowQuickItem(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="pos-btn pos-btn-primary">
                  เพิ่มลงตะกร้า
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <CheckoutModal
          items={cart}
          subtotal={subtotal}
          discount={discount}
          total={total}
          settings={settings}
          submitting={submitting}
          onConfirm={handleCheckoutConfirm}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </div>
  )
}
