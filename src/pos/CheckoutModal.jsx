import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Banknote, QrCode, X, CheckCircle2, AlertCircle } from 'lucide-react'
import { formatBaht, generatePromptPayPayload } from '../lib/promptpay.js'

const QUICK_CASH = [20, 50, 100, 500, 1000]

export default function CheckoutModal({
  items,
  subtotal,
  discount,
  total,
  settings,
  submitting,
  onConfirm,
  onClose,
}) {
  const [method, setMethod] = useState('เงินสด')
  const [cashInput, setCashInput] = useState(String(total))
  const [note, setNote] = useState('')
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [error, setError] = useState('')

  const cashGiven = Number(cashInput || 0)
  const change = Math.max(cashGiven - total, 0)
  const promptpayId = settings?.promptpay_id || ''

  useEffect(() => {
    setCashInput(String(total))
  }, [total])

  useEffect(() => {
    let active = true
    if (method !== 'พร้อมเพย์ QR') return
    const payload = generatePromptPayPayload(promptpayId, total)
    if (!payload) {
      setQrDataUrl('')
      return
    }
    QRCode.toDataURL(payload, {
      width: 260,
      margin: 2,
      color: { dark: '#16301f', light: '#ffffff' },
    })
      .then(url => {
        if (active) setQrDataUrl(url)
      })
      .catch(() => {
        if (active) setQrDataUrl('')
      })
    return () => { active = false }
  }, [method, promptpayId, total])

  async function handleConfirm() {
    setError('')
    if (method === 'เงินสด' && cashGiven < total) {
      setError('จำนวนเงินที่รับมาน้อยกว่ายอดสุทธิ')
      return
    }
    try {
      await onConfirm({
        paymentMethod: method,
        cashGiven: method === 'เงินสด' ? cashGiven : null,
        note: note.trim(),
      })
    } catch (err) {
      setError(err.message || 'ไม่สามารถบันทึกการขายได้')
    }
  }

  return (
    <div className="pos-modal-backdrop" onClick={onClose}>
      <div className="pos-modal pos-checkout-modal" onClick={e => e.stopPropagation()}>
        <div className="pos-modal-hd">
          <div className="pos-modal-title">
            <CheckCircle2 size={20} />
            <span>รับชำระเงิน ({items.reduce((s, it) => s + it.qty, 0)} ชิ้น)</span>
          </div>
          <button type="button" className="pos-icon-btn" onClick={onClose} aria-label="ปิด">
            <X size={20} />
          </button>
        </div>

        <div className="pos-checkout-body">
          <div className="pos-checkout-summary">
            <div className="pcs-label">ยอดชำระสุทธิ</div>
            <div className="pcs-total">{formatBaht(total)}</div>
            {discount > 0 && (
              <div className="pcs-sub">
                ยอดรวม {formatBaht(subtotal)} · ส่วนลด -{formatBaht(discount)}
              </div>
            )}
          </div>

          <div className="pos-method-tabs">
            <button
              type="button"
              className={`pos-method-tab${method === 'เงินสด' ? ' active' : ''}`}
              onClick={() => { setMethod('เงินสด'); setError('') }}
            >
              <Banknote size={20} />
              <span>เงินสด</span>
            </button>
            <button
              type="button"
              className={`pos-method-tab${method === 'พร้อมเพย์ QR' ? ' active' : ''}`}
              onClick={() => { setMethod('พร้อมเพย์ QR'); setError('') }}
            >
              <QrCode size={20} />
              <span>พร้อมเพย์ QR</span>
            </button>
          </div>

          {method === 'เงินสด' ? (
            <div className="pos-cash-box">
              <label className="pos-field">
                <span>รับเงินสดมา (บาท)</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="pos-cash-input"
                  value={cashInput}
                  onChange={e => setCashInput(e.target.value)}
                  autoFocus
                />
              </label>

              <div className="pos-quick-cash">
                <button
                  type="button"
                  className="pos-chip-btn exact"
                  onClick={() => setCashInput(String(total))}
                >
                  พอดี ({formatBaht(total)})
                </button>
                {QUICK_CASH.map(amt => (
                  <button
                    key={amt}
                    type="button"
                    className="pos-chip-btn"
                    onClick={() => setCashInput(String(amt))}
                  >
                    ฿{amt}
                  </button>
                ))}
              </div>

              <div className={`pos-change-banner${cashGiven < total ? ' short' : ''}`}>
                <span>{cashGiven < total ? 'ยังขาดอีก' : 'เงินทอน'}</span>
                <strong>
                  {cashGiven < total ? formatBaht(total - cashGiven) : formatBaht(change)}
                </strong>
              </div>
            </div>
          ) : (
            <div className="pos-qr-box">
              {qrDataUrl ? (
                <>
                  <div className="pos-qr-badge">Thai QR PromptPay</div>
                  <img src={qrDataUrl} alt="PromptPay QR Code" className="pos-qr-img" />
                  <div className="pos-qr-info">
                    <div className="pos-qr-name">{settings?.promptpay_name || 'ร้านค้าซอย 18A'}</div>
                    <div className="pos-qr-id">พร้อมเพย์: {promptpayId}</div>
                    <div className="pos-qr-amt">ยอดโอน: {formatBaht(total)}</div>
                  </div>
                </>
              ) : (
                <div className="pos-alert warn">
                  <AlertCircle size={18} />
                  <span>กรุณาตั้งค่าเบอร์พร้อมเพย์หรือเลขบัตรประชาชนในแท็บ &quot;ตั้งค่าร้าน&quot; ก่อนสร้าง QR Code</span>
                </div>
              )}
            </div>
          )}

          <label className="pos-field" style={{ marginTop: 14 }}>
            <span>หมายเหตุบิล (ไม่บังคับ)</span>
            <input
              type="text"
              placeholder="เช่น ส่งบ้านเลขที่ 18/5, ไม่ใส่ถุง"
              value={note}
              onChange={e => setNote(e.target.value)}
            />
          </label>

          {error && (
            <div className="pos-alert error" style={{ marginTop: 12 }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="pos-modal-ft">
          <button type="button" className="pos-btn pos-btn-secondary" onClick={onClose} disabled={submitting}>
            ยกเลิก
          </button>
          <button
            type="button"
            className="pos-btn pos-btn-primary pos-btn-lg"
            onClick={handleConfirm}
            disabled={submitting || (method === 'เงินสด' && cashGiven < total)}
          >
            {submitting
              ? 'กำลังบันทึกบิล...'
              : method === 'พร้อมเพย์ QR'
                ? 'ยืนยันรับเงินโอนแล้ว'
                : 'ยืนยันชำระเงิน & ออกใบเสร็จ'}
          </button>
        </div>
      </div>
    </div>
  )
}
