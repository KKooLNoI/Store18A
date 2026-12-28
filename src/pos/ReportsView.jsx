import { useMemo, useState } from 'react'
import {
  TrendingUp,
  ReceiptText,
  Banknote,
  QrCode,
  Search,
  RotateCcw,
  Award,
  ShoppingBag,
} from 'lucide-react'
import { formatBaht, formatThaiDateTime } from '../lib/promptpay.js'

const PERIODS = [
  { key: 'today', label: 'วันนี้' },
  { key: '7d', label: '7 วันล่าสุด' },
  { key: 'month', label: 'เดือนนี้' },
  { key: 'all', label: 'ทั้งหมด' },
]

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function getDateKey(iso) {
  const d = new Date(iso)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function ReportsView({ orders, onSelectReceipt, onVoidOrder }) {
  const [period, setPeriod] = useState('today')
  const [search, setSearch] = useState('')
  const [payFilter, setPayFilter] = useState('all')

  const scopedOrders = useMemo(() => {
    const now = new Date()
    const todayStart = startOfDay(now)
    const sevenDaysStart = new Date(todayStart)
    sevenDaysStart.setDate(sevenDaysStart.getDate() - 6)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    return orders.filter(o => {
      const created = new Date(o.created_at)
      if (period === 'today') return created >= todayStart
      if (period === '7d') return created >= sevenDaysStart
      if (period === 'month') return created >= monthStart
      return true
    })
  }, [orders, period])

  const paidOrders = useMemo(
    () => scopedOrders.filter(o => o.status !== 'voided'),
    [scopedOrders]
  )

  const summary = useMemo(() => {
    let revenue = 0
    let cash = 0
    let promptpay = 0
    let itemsSold = 0
    const productMap = new Map()

    for (const o of paidOrders) {
      const amt = Number(o.total || 0)
      revenue += amt
      if (o.payment_method === 'เงินสด') cash += amt
      else promptpay += amt

      const items = o.order_items || []
      for (const it of items) {
        const qty = Number(it.qty || 0)
        const lineTotal = Number(it.price || 0) * qty
        itemsSold += qty
        const prev = productMap.get(it.name) || { name: it.name, qty: 0, revenue: 0 }
        prev.qty += qty
        prev.revenue += lineTotal
        productMap.set(it.name, prev)
      }
    }

    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6)

    return {
      revenue,
      bills: paidOrders.length,
      avgBill: paidOrders.length > 0 ? revenue / paidOrders.length : 0,
      cash,
      promptpay,
      itemsSold,
      topProducts,
    }
  }, [paidOrders])

  // Daily bar chart data (last 7 days or month days)
  const chartData = useMemo(() => {
    const daysCount = period === 'month' ? new Date().getDate() : 7
    const today = startOfDay(new Date())
    const buckets = []
    const map = new Map()

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const key = getDateKey(d.toISOString())
      const label = d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })
      const entry = { key, label, total: 0, count: 0 }
      buckets.push(entry)
      map.set(key, entry)
    }

    for (const o of orders) {
      if (o.status === 'voided') continue
      const key = getDateKey(o.created_at)
      const b = map.get(key)
      if (b) {
        b.total += Number(o.total || 0)
        b.count += 1
      }
    }
    const maxVal = Math.max(...buckets.map(b => b.total), 1)
    return { buckets, maxVal }
  }, [orders, period])

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase()
    return scopedOrders.filter(o => {
      if (payFilter !== 'all' && o.payment_method !== payFilter) return false
      if (!q) return true
      const itemNames = (o.order_items || []).map(i => i.name).join(' ').toLowerCase()
      return (
        (o.receipt_no && o.receipt_no.toLowerCase().includes(q)) ||
        String(o.id).includes(q) ||
        (o.note && o.note.toLowerCase().includes(q)) ||
        itemNames.includes(q)
      )
    })
  }, [scopedOrders, payFilter, search])

  async function handleVoid(order) {
    if (!window.confirm(`ยืนยันยกเลิกบิล ${order.receipt_no || `#${order.id}`} (${formatBaht(order.total)}) และคืนสต็อกสินค้าใช่ไหมครับ?`)) {
      return
    }
    await onVoidOrder(order.id)
  }

  return (
    <div className="pos-section-page">
      {/* Period Selector */}
      <div className="pos-report-top">
        <div>
          <h2 className="pos-page-title">รายงานยอดขาย &amp; ประวัติบิล</h2>
          <p className="pos-page-sub">อัปเดตตรงจากฐานข้อมูล Cloud Supabase แบบเรียลไทม์</p>
        </div>
        <div className="pos-pill-group">
          {PERIODS.map(p => (
            <button
              key={p.key}
              type="button"
              className={`pos-pill${period === p.key ? ' active' : ''}`}
              onClick={() => setPeriod(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="pos-kpi-grid four">
        <div className="pos-kpi-card highlight">
          <div className="kpi-head">
            <span className="kpi-label">ยอดขายสุทธิ</span>
            <TrendingUp size={18} />
          </div>
          <div className="kpi-val">{formatBaht(summary.revenue)}</div>
          <div className="kpi-sub">{summary.bills} บิลสำเร็จ · เฉลี่ย {formatBaht(summary.avgBill)}/บิล</div>
        </div>

        <div className="pos-kpi-card">
          <div className="kpi-head">
            <span className="kpi-label">รับเงินสด</span>
            <Banknote size={18} />
          </div>
          <div className="kpi-val good">{formatBaht(summary.cash)}</div>
          <div className="kpi-sub">
            {summary.revenue > 0 ? Math.round((summary.cash / summary.revenue) * 100) : 0}% ของยอดขาย
          </div>
        </div>

        <div className="pos-kpi-card">
          <div className="kpi-head">
            <span className="kpi-label">พร้อมเพย์ QR</span>
            <QrCode size={18} />
          </div>
          <div className="kpi-val sky">{formatBaht(summary.promptpay)}</div>
          <div className="kpi-sub">
            {summary.revenue > 0 ? Math.round((summary.promptpay / summary.revenue) * 100) : 0}% ของยอดขาย
          </div>
        </div>

        <div className="pos-kpi-card">
          <div className="kpi-head">
            <span className="kpi-label">จำนวนสินค้าที่ขาย</span>
            <ShoppingBag size={18} />
          </div>
          <div className="kpi-val">{summary.itemsSold}</div>
          <div className="kpi-sub">ชิ้นในช่วงเวลาที่เลือก</div>
        </div>
      </div>

      {/* Chart + Top Products */}
      <div className="pos-analytics-grid">
        <div className="pos-panel">
          <div className="pos-panel-title">
            <TrendingUp size={18} />
            <span>กราฟยอดขายรายวัน ({period === 'month' ? 'เดือนนี้' : '7 วันล่าสุด'})</span>
          </div>
          <div className="pos-bar-chart">
            {chartData.buckets.map(b => {
              const pct = Math.max((b.total / chartData.maxVal) * 100, b.total > 0 ? 6 : 2)
              return (
                <div key={b.key} className="pbc-col" title={`${b.label}: ${formatBaht(b.total)} (${b.count} บิล)`}>
                  <div className="pbc-val">{b.total > 0 ? formatBaht(b.total) : ''}</div>
                  <div className="pbc-track">
                    <div
                      className={`pbc-bar${b.total > 0 ? ' has-val' : ''}`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <div className="pbc-lbl">{b.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="pos-panel">
          <div className="pos-panel-title">
            <Award size={18} />
            <span>สินค้าขายดี</span>
          </div>
          {summary.topProducts.length === 0 ? (
            <div className="pos-empty-inline">ยังไม่มีรายการขายในช่วงเวลานี้</div>
          ) : (
            <ul className="pos-top-list">
              {summary.topProducts.map((tp, i) => (
                <li key={tp.name}>
                  <span className={`ptl-rank r${i + 1}`}>{i + 1}</span>
                  <div className="ptl-info">
                    <div className="ptl-name">{tp.name}</div>
                    <div className="ptl-qty">ขายไป {tp.qty} ชิ้น</div>
                  </div>
                  <strong className="ptl-rev">{formatBaht(tp.revenue)}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Order History Table */}
      <div className="pos-panel">
        <div className="pos-panel-hd">
          <div className="pos-panel-title" style={{ marginBottom: 0 }}>
            <ReceiptText size={18} />
            <span>ประวัติบิลขาย ({filteredHistory.length})</span>
          </div>
          <div className="pos-history-filters">
            <div className="pos-search-box compact">
              <Search size={16} />
              <input
                type="text"
                placeholder="ค้นหาเลขที่บิล หรือชื่อสินค้า..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select
              className="pos-select"
              value={payFilter}
              onChange={e => setPayFilter(e.target.value)}
            >
              <option value="all">ทุกช่องทางชำระ</option>
              <option value="เงินสด">เงินสด</option>
              <option value="พร้อมเพย์ QR">พร้อมเพย์ QR</option>
            </select>
          </div>
        </div>

        <div className="pos-table-wrap">
          <table className="pos-table">
            <thead>
              <tr>
                <th>เลขที่บิล / เวลา</th>
                <th>รายการสินค้า</th>
                <th>ช่องทาง</th>
                <th className="num">ยอดสุทธิ</th>
                <th className="center">สถานะ</th>
                <th className="num">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="pos-table-empty">
                    ยังไม่มีประวัติบิลในช่วงเวลานี้
                  </td>
                </tr>
              ) : (
                filteredHistory.map(o => {
                  const items = o.order_items || []
                  const preview = items.map(i => `${i.name} x${i.qty}`).join(', ')
                  const isVoided = o.status === 'voided'
                  return (
                    <tr key={o.id} className={isVoided ? 'row-muted' : ''}>
                      <td>
                        <div className="ord-no">{o.receipt_no || `#${o.id}`}</div>
                        <div className="ord-time">{formatThaiDateTime(o.created_at)}</div>
                      </td>
                      <td>
                        <div className="ord-items" title={preview}>
                          {preview || '-'}
                        </div>
                        {o.note && <div className="ord-note">📝 {o.note}</div>}
                      </td>
                      <td>
                        <span className={`pay-pill ${o.payment_method === 'เงินสด' ? 'cash' : 'qr'}`}>
                          {o.payment_method}
                        </span>
                      </td>
                      <td className="num">
                        <strong className={isVoided ? 'strike' : 'ord-total'}>
                          {formatBaht(o.total)}
                        </strong>
                      </td>
                      <td className="center">
                        <span className={`status-pill ${isVoided ? 'voided' : 'paid'}`}>
                          {isVoided ? 'ยกเลิกแล้ว' : 'ชำระแล้ว'}
                        </span>
                      </td>
                      <td className="num">
                        <div className="inv-actions">
                          <button
                            type="button"
                            className="pos-btn pos-btn-secondary pos-btn-sm"
                            onClick={() => onSelectReceipt(o)}
                          >
                            <ReceiptText size={14} />
                            <span>ใบเสร็จ</span>
                          </button>
                          {!isVoided && (
                            <button
                              type="button"
                              className="pos-icon-btn danger"
                              onClick={() => handleVoid(o)}
                              title="ยกเลิกบิลและคืนสต็อก"
                            >
                              <RotateCcw size={15} />
                            </button>
                          )}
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
    </div>
  )
}
