import { useState } from 'react'
import { Printer, Copy, Check, X, ReceiptText } from 'lucide-react'
import { formatBaht, formatNumber, formatThaiDateTime } from '../lib/promptpay.js'

export default function ReceiptModal({ order, settings, onClose }) {
  const [copied, setCopied] = useState(false)
  if (!order) return null

  const storeName = settings?.store_name || 'ร้านค้าซอย 18A & สวนยายศรี'
  const storePhone = settings?.store_phone || '061-785-6138'
  const storeAddress = settings?.store_address || 'ร้านค้าซอย 18A'
  const footerText = settings?.receipt_footer || 'ขอบคุณที่อุดหนุนครับ/ค่ะ 💚'
  const items = order.items || order.order_items || []

  function buildLineText() {
    const lines = [
      `🧾 ใบเสร็จรับเงิน ${storeName}`,
      `เลขที่: ${order.receipt_no || `#${order.id}`}`,
      `วันที่: ${formatThaiDateTime(order.created_at)}`,
      '--------------------',
      ...items.map(
        it => `• ${it.name} x${it.qty} = ${formatBaht(Number(it.price) * Number(it.qty))}`
      ),
      '--------------------',
    ]
    if (Number(order.discount) > 0) {
      lines.push(`ยอดรวม: ${formatBaht(order.subtotal)}`)
      lines.push(`ส่วนลด: -${formatBaht(order.discount)}`)
    }
    lines.push(`ยอดสุทธิ: ${formatBaht(order.total)}`)
    lines.push(`ชำระโดย: ${order.payment_method}`)
    if (order.payment_method === 'เงินสด' && order.cash_given != null) {
      lines.push(`รับเงิน: ${formatBaht(order.cash_given)} | ทอน: ${formatBaht(order.change)}`)
    }
    lines.push('--------------------')
    lines.push(footerText)
    return lines.join('\n')
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(buildLineText())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // fallback ignored
    }
  }

  return (
    <div className="pos-modal-backdrop" onClick={onClose}>
      <div className="pos-modal pos-receipt-modal" onClick={e => e.stopPropagation()}>
        <div className="pos-modal-hd no-print">
          <div className="pos-modal-title">
            <ReceiptText size={20} />
            <span>ใบเสร็จรับเงิน</span>
          </div>
          <button type="button" className="pos-icon-btn" onClick={onClose} aria-label="ปิด">
            <X size={20} />
          </button>
        </div>

        {/* Printable 80mm Receipt Area */}
        <div className="pos-receipt-paper" id="pos-printable-receipt">
          <div className="rcp-head">
            <div className="rcp-store">{storeName}</div>
            {storeAddress && <div className="rcp-sub">{storeAddress}</div>}
            {storePhone && <div className="rcp-sub">โทร. {storePhone}</div>}
          </div>

          <div className="rcp-divider" />

          <div className="rcp-meta">
            <div><span>เลขที่บิล</span><strong>{order.receipt_no || `#${order.id}`}</strong></div>
            <div><span>วันที่</span><span>{formatThaiDateTime(order.created_at)}</span></div>
            {order.cashier_name && <div><span>ผู้ขาย</span><span>{order.cashier_name}</span></div>}
            {order.status === 'voided' && (
              <div className="rcp-void-stamp">*** ยกเลิกบิลแล้ว (VOID) ***</div>
            )}
          </div>

          <div className="rcp-divider" />

          <table className="rcp-table">
            <thead>
              <tr>
                <th>รายการ</th>
                <th className="num">จำนวน</th>
                <th className="num">รวม</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, idx) => (
                <tr key={it.id || `${it.name}-${idx}`}>
                  <td>
                    <div className="rcp-item-name">{it.name}</div>
                    <div className="rcp-item-price">@{formatNumber(it.price)}</div>
                  </td>
                  <td className="num">x{it.qty}</td>
                  <td className="num">{formatNumber(Number(it.price) * Number(it.qty))}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="rcp-divider" />

          <div className="rcp-totals">
            {Number(order.discount) > 0 && (
              <>
                <div><span>ยอดรวมสินค้า</span><span>{formatNumber(order.subtotal)}</span></div>
                <div><span>ส่วนลด</span><span>-{formatNumber(order.discount)}</span></div>
              </>
            )}
            <div className="rcp-grand">
              <span>ยอดสุทธิ</span>
              <span>{formatBaht(order.total)}</span>
            </div>
            <div><span>ชำระโดย</span><span>{order.payment_method}</span></div>
            {order.payment_method === 'เงินสด' && order.cash_given != null && (
              <>
                <div><span>รับเงินสด</span><span>{formatNumber(order.cash_given)}</span></div>
                <div className="rcp-change"><span>เงินทอน</span><span>{formatBaht(order.change)}</span></div>
              </>
            )}
          </div>

          {order.note && (
            <>
              <div className="rcp-divider" />
              <div className="rcp-note">หมายเหตุ: {order.note}</div>
            </>
          )}

          <div className="rcp-divider" />
          <div className="rcp-foot">{footerText}</div>
        </div>

        <div className="pos-modal-ft no-print">
          <button type="button" className="pos-btn pos-btn-secondary" onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? 'คัดลอกแล้ว!' : 'คัดลอกส่ง LINE'}</span>
          </button>
          <button type="button" className="pos-btn pos-btn-primary" onClick={() => window.print()}>
            <Printer size={16} />
            <span>พิมพ์ใบเสร็จ</span>
          </button>
        </div>
      </div>
    </div>
  )
}
