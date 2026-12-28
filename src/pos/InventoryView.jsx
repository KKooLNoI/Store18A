import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  ScanBarcode,
  AlertTriangle,
  Eye,
  EyeOff,
  X,
  Package,
} from 'lucide-react'
import { formatBaht } from '../lib/promptpay.js'
import ProductImage from '../components/ProductImage.jsx'
import BarcodeScannerModal from './BarcodeScannerModal.jsx'

const SECTION_LABELS = {
  store: '🏪 ร้านของชำ',
  veggie: '🥬 ผักสวนยายศรี',
  menu: '🍛 เมนู อ.-พฤ.',
}

const DEFAULT_FORM = {
  id: null,
  name: '',
  section: 'store',
  category: 'เครื่องดื่ม',
  unit: '',
  price: '',
  cost_price: '0',
  stock: '10',
  low_stock_threshold: '5',
  barcode: '',
  emoji: '🏪',
  image_url: '',
  description: '',
  tag: '',
  color: '#dcfce7,#bbf7d0',
  spicy: '0',
  is_active: true,
  show_on_storefront: true,
}

const CATEGORY_SUGGESTIONS = [
  'เครื่องดื่ม',
  'อาหาร',
  'ขนมปัง',
  'ขนมขบเคี้ยว',
  'ผลไม้',
  'ของใช้',
  'เครื่องปรุง',
  'ผักสด',
  'เมนูอาหาร',
  'อื่นๆ',
]

export default function InventoryView({
  products,
  onSaveProduct,
  onDeleteProduct,
  onQuickStock,
  onToggleStorefront,
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(DEFAULT_FORM)
  const [saving, setSaving] = useState(false)
  const [showScanner, setShowScanner] = useState(false)
  const [error, setError] = useState('')

  const stats = useMemo(() => {
    const low = products.filter(
      p => Number(p.stock) > 0 && Number(p.stock) <= Number(p.low_stock_threshold ?? 5)
    ).length
    const out = products.filter(p => Number(p.stock) <= 0).length
    const visible = products.filter(p => p.is_active && p.show_on_storefront).length
    return { total: products.length, low, out, visible }
  }, [products])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter(p => {
      if (filter === 'low') {
        if (Number(p.stock) > Number(p.low_stock_threshold ?? 5)) return false
      } else if (filter !== 'all' && (p.section || 'store') !== filter) {
        return false
      }
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q))
      )
    })
  }, [products, filter, search])

  function openCreate() {
    setError('')
    setForm(DEFAULT_FORM)
    setModalOpen(true)
  }

  function openEdit(p) {
    setError('')
    setForm({
      id: p.id,
      name: p.name || '',
      section: p.section || 'store',
      category: p.category || 'อื่นๆ',
      unit: p.unit || '',
      price: String(p.price ?? ''),
      cost_price: String(p.cost_price ?? 0),
      stock: String(p.stock ?? 0),
      low_stock_threshold: String(p.low_stock_threshold ?? 5),
      barcode: p.barcode || '',
      emoji: p.emoji || '🏪',
      image_url: p.image_url || '',
      description: p.description || '',
      tag: p.tag || '',
      color: p.color || '#dcfce7,#bbf7d0',
      spicy: String(p.spicy ?? 0),
      is_active: p.is_active !== false,
      show_on_storefront: p.show_on_storefront !== false,
    })
    setModalOpen(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) {
      setError('กรุณากรอกชื่อสินค้า')
      return
    }
    const price = Number(form.price)
    const stock = Math.max(parseInt(form.stock, 10) || 0, 0)
    if (!Number.isFinite(price) || price < 0) {
      setError('กรุณากรอกราคาที่ถูกต้อง')
      return
    }
    setSaving(true)
    try {
      await onSaveProduct({
        id: form.id,
        name: form.name.trim(),
        section: form.section,
        category: form.category.trim() || 'อื่นๆ',
        unit: form.unit.trim(),
        price,
        cost_price: Math.max(Number(form.cost_price || 0), 0),
        stock,
        low_stock_threshold: Math.max(parseInt(form.low_stock_threshold, 10) || 5, 0),
        barcode: form.barcode.trim(),
        emoji: form.emoji.trim() || '🏪',
        image_url: form.image_url.trim(),
        description: form.description.trim(),
        tag: form.tag.trim() || null,
        color: form.color.trim() || '#dcfce7,#bbf7d0',
        spicy: Math.min(Math.max(parseInt(form.spicy, 10) || 0, 0), 3),
        is_active: Boolean(form.is_active),
        show_on_storefront: Boolean(form.show_on_storefront),
      })
      setModalOpen(false)
    } catch (err) {
      setError(err.message || 'บันทึกสินค้าไม่สำเร็จ')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(p) {
    if (!window.confirm(`ต้องการลบสินค้า "${p.name}" ใช่ไหมครับ?`)) return
    await onDeleteProduct(p.id, p.name)
  }

  return (
    <div className="pos-section-page">
      {/* KPI Strip */}
      <div className="pos-kpi-grid">
        <div className="pos-kpi-card">
          <div className="kpi-label">สินค้าทั้งหมด</div>
          <div className="kpi-val">{stats.total}</div>
          <div className="kpi-sub">รายการในระบบ</div>
        </div>
        <div
          className={`pos-kpi-card clickable${filter === 'low' ? ' active' : ''}`}
          onClick={() => setFilter(filter === 'low' ? 'all' : 'low')}
        >
          <div className="kpi-label">สต็อกใกล้หมด / หมด</div>
          <div className="kpi-val warn">{stats.low + stats.out}</div>
          <div className="kpi-sub">หมด {stats.out} · ใกล้หมด {stats.low}</div>
        </div>
        <div className="pos-kpi-card">
          <div className="kpi-label">แสดงบนเว็บหน้าร้าน</div>
          <div className="kpi-val good">{stats.visible}</div>
          <div className="kpi-sub">ซิงค์อัตโนมัติไปหน้า /</div>
        </div>
      </div>

      {/* Controls */}
      <div className="pos-panel">
        <div className="pos-panel-hd">
          <div className="pos-search-box">
            <Search size={17} />
            <input
              type="text"
              placeholder="ค้นหาชื่อสินค้า, บาร์โค้ด หรือหมวดหมู่..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button type="button" className="pos-btn pos-btn-primary" onClick={openCreate}>
            <Plus size={18} />
            <span>เพิ่มสินค้าใหม่</span>
          </button>
        </div>

        <div className="pos-pill-group" style={{ marginBottom: 16 }}>
          {[
            { key: 'all', label: `ทั้งหมด (${products.length})` },
            { key: 'store', label: '🏪 ร้านของชำ' },
            { key: 'veggie', label: '🥬 ผักสวนยายศรี' },
            { key: 'menu', label: '🍛 เมนู อ.-พฤ.' },
            { key: 'low', label: `⚠️ สต็อกน้อย (${stats.low + stats.out})` },
          ].map(tab => (
            <button
              key={tab.key}
              type="button"
              className={`pos-pill${filter === tab.key ? ' active' : ''}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="pos-table-wrap">
          <table className="pos-table">
            <thead>
              <tr>
                <th>สินค้า</th>
                <th>โซน / หมวด</th>
                <th>บาร์โค้ด</th>
                <th className="num">ราคา</th>
                <th className="center">สต็อก</th>
                <th className="center">หน้าร้าน</th>
                <th className="num">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="pos-table-empty">
                    ไม่พบรายการสินค้า
                  </td>
                </tr>
              ) : (
                filtered.map(p => {
                  const isOut = Number(p.stock) <= 0
                  const isLow = !isOut && Number(p.stock) <= Number(p.low_stock_threshold ?? 5)
                  return (
                    <tr key={p.id} className={!p.is_active ? 'row-muted' : ''}>
                      <td>
                        <div className="inv-prod-cell">
                          <div
                            className="inv-thumb"
                            style={{ background: `linear-gradient(135deg,${p.color || '#dcfce7,#bbf7d0'})` }}
                          >
                            <ProductImage
                              src={p.image_url}
                              alt={p.name}
                              emoji={p.emoji || '🏪'}
                            />
                          </div>
                          <div>
                            <div className="inv-name">{p.name}</div>
                            <div className="inv-unit">{p.unit || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="inv-sec">{SECTION_LABELS[p.section || 'store']}</div>
                        <div className="inv-cat">{p.category || 'อื่นๆ'}</div>
                      </td>
                      <td>
                        <code className="pos-code">{p.barcode || '—'}</code>
                      </td>
                      <td className="num">
                        <strong className="inv-price">{formatBaht(p.price)}</strong>
                      </td>
                      <td className="center">
                        <div className="inv-stock-ctrl">
                          <button
                            type="button"
                            className="inv-step-btn"
                            onClick={() => onQuickStock(p, -1)}
                            disabled={Number(p.stock) <= 0}
                            title="ลดสต็อก 1"
                          >
                            -1
                          </button>
                          <span className={`inv-stock-pill${isOut ? ' out' : isLow ? ' low' : ''}`}>
                            {isLow || isOut ? <AlertTriangle size={12} /> : null}
                            {p.stock}
                          </span>
                          <button
                            type="button"
                            className="inv-step-btn"
                            onClick={() => onQuickStock(p, 1)}
                            title="เพิ่มสต็อก 1"
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            className="inv-step-btn plus"
                            onClick={() => onQuickStock(p, 10)}
                            title="เติมสต็อก +10"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                      <td className="center">
                        <button
                          type="button"
                          className={`inv-vis-btn${p.show_on_storefront ? ' on' : ''}`}
                          onClick={() => onToggleStorefront(p)}
                          title={p.show_on_storefront ? 'แสดงบนเว็บหน้าร้าน (คลิกเพื่อซ่อน)' : 'ซ่อนจากเว็บหน้าร้าน (คลิกเพื่อแสดง)'}
                        >
                          {p.show_on_storefront ? <Eye size={15} /> : <EyeOff size={15} />}
                          <span>{p.show_on_storefront ? 'แสดง' : 'ซ่อน'}</span>
                        </button>
                      </td>
                      <td className="num">
                        <div className="inv-actions">
                          <button
                            type="button"
                            className="pos-icon-btn"
                            onClick={() => openEdit(p)}
                            title="แก้ไข"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            type="button"
                            className="pos-icon-btn danger"
                            onClick={() => handleDelete(p)}
                            title="ลบ"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="pos-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="pos-modal pos-form-modal" onClick={e => e.stopPropagation()}>
            <div className="pos-modal-hd">
              <div className="pos-modal-title">
                <Package size={20} />
                <span>{form.id ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}</span>
              </div>
              <button type="button" className="pos-icon-btn" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="pos-modal-body">
              {error && <div className="pos-alert error" style={{ marginBottom: 14 }}>{error}</div>}

              <div className="pos-form-grid">
                <label className="pos-field span-2">
                  <span>ชื่อสินค้า *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="เช่น น้ำดื่ม 600ml, ผักบุ้ง, ข้าวกะเพรา"
                  />
                </label>

                <label className="pos-field">
                  <span>โซนหน้าร้าน</span>
                  <select
                    value={form.section}
                    onChange={e => setForm(f => ({ ...f, section: e.target.value }))}
                  >
                    <option value="store">🏪 ร้านของชำ</option>
                    <option value="veggie">🥬 ผักสวนยายศรี</option>
                    <option value="menu">🍛 เมนู อ.-พฤ.</option>
                  </select>
                </label>

                <label className="pos-field">
                  <span>หมวดหมู่</span>
                  <input
                    type="text"
                    list="pos-cat-suggestions"
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    placeholder="เช่น เครื่องดื่ม, ผักสด"
                  />
                  <datalist id="pos-cat-suggestions">
                    {CATEGORY_SUGGESTIONS.map(c => <option key={c} value={c} />)}
                  </datalist>
                </label>

                <label className="pos-field">
                  <span>ราคาขาย (บาท) *</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                  />
                </label>

                <label className="pos-field">
                  <span>หน่วยขาย</span>
                  <input
                    type="text"
                    value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    placeholder="เช่น ขวด, กำ, ถุง 5 กก., กล่อง"
                  />
                </label>

                <label className="pos-field">
                  <span>จำนวนสต็อกคงเหลือ</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                  />
                </label>

                <label className="pos-field">
                  <span>เตือนสต็อกต่ำเมื่อ ≤</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.low_stock_threshold}
                    onChange={e => setForm(f => ({ ...f, low_stock_threshold: e.target.value }))}
                  />
                </label>

                <label className="pos-field span-2">
                  <span>รหัสบาร์โค้ด (สแกนหรือพิมพ์เองได้)</span>
                  <div className="pos-input-with-btn">
                    <input
                      type="text"
                      value={form.barcode}
                      onChange={e => setForm(f => ({ ...f, barcode: e.target.value }))}
                      placeholder="เช่น 8850006551007"
                    />
                    <button
                      type="button"
                      className="pos-btn pos-btn-accent"
                      onClick={() => setShowScanner(true)}
                    >
                      <ScanBarcode size={16} />
                      <span>สแกน</span>
                    </button>
                  </div>
                </label>

                <label className="pos-field">
                  <span>อีโมจิ (เมื่อไม่มีรูป)</span>
                  <input
                    type="text"
                    value={form.emoji}
                    onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))}
                    placeholder="🏪"
                  />
                </label>

                <label className="pos-field">
                  <span>ป้ายกำกับ (Tag)</span>
                  <input
                    type="text"
                    value={form.tag}
                    onChange={e => setForm(f => ({ ...f, tag: e.target.value }))}
                    placeholder="เช่น ขายดี, ปลูกเอง, คัดเกรด"
                  />
                </label>

                <label className="pos-field span-2">
                  <span>ลิงก์รูปภาพ (URL ไม่บังคับ)</span>
                  <input
                    type="url"
                    value={form.image_url}
                    onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                    placeholder="https://..."
                  />
                </label>

                <label className="pos-field span-2">
                  <span>คำอธิบายสั้นๆ (แสดงบนหน้าผักสด/เมนูอาหาร)</span>
                  <input
                    type="text"
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="รายละเอียดสินค้า..."
                  />
                </label>

                <div className="pos-checkbox-row span-2">
                  <label className="pos-check">
                    <input
                      type="checkbox"
                      checked={form.show_on_storefront}
                      onChange={e => setForm(f => ({ ...f, show_on_storefront: e.target.checked }))}
                    />
                    <span>แสดงสินค้านี้บนเว็บหน้าร้าน (ซิงค์ราคา/สต็อกอัตโนมัติ)</span>
                  </label>

                  <label className="pos-check">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                    />
                    <span>เปิดขายในระบบ POS</span>
                  </label>
                </div>
              </div>

              <div className="pos-modal-ft" style={{ padding: '18px 0 0' }}>
                <button type="button" className="pos-btn pos-btn-secondary" onClick={() => setModalOpen(false)}>
                  ยกเลิก
                </button>
                <button type="submit" className="pos-btn pos-btn-primary" disabled={saving}>
                  {saving ? 'กำลังบันทึก...' : form.id ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showScanner && (
        <BarcodeScannerModal
          title="สแกนบาร์โค้ดเพื่อใส่ในข้อมูลสินค้า"
          onClose={() => setShowScanner(false)}
          onDetected={code => {
            setForm(f => ({ ...f, barcode: code }))
            setShowScanner(false)
          }}
        />
      )}
    </div>
  )
}
