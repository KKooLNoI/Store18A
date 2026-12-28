import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Save, QrCode, Store } from 'lucide-react'
import { generatePromptPayPayload } from '../lib/promptpay.js'

export default function SettingsView({ settings, onSaveSettings }) {
  const [form, setForm] = useState({
    store_name: settings?.store_name || 'ร้านค้าซอย 18A & สวนยายศรี',
    store_phone: settings?.store_phone || '061-785-6138',
    store_address: settings?.store_address || 'ร้านค้าซอย 18A',
    promptpay_id: settings?.promptpay_id || '0617856138',
    promptpay_name: settings?.promptpay_name || 'ร้านค้าซอย 18A',
    receipt_footer: settings?.receipt_footer || 'ขอบคุณที่อุดหนุนครับ/ค่ะ 💚',
    staff_invite_code: settings?.staff_invite_code || '18A-POS-2569',
  })
  const [saving, setSaving] = useState(false)
  const [previewQr, setPreviewQr] = useState('')

  useEffect(() => {
    if (!settings) return
    setForm({
      store_name: settings.store_name || '',
      store_phone: settings.store_phone || '',
      store_address: settings.store_address || '',
      promptpay_id: settings.promptpay_id || '',
      promptpay_name: settings.promptpay_name || '',
      receipt_footer: settings.receipt_footer || '',
      staff_invite_code: settings.staff_invite_code || '',
    })
  }, [settings])

  useEffect(() => {
    let active = true
    const payload = generatePromptPayPayload(form.promptpay_id, 100)
    if (!payload) {
      setPreviewQr('')
      return
    }
    QRCode.toDataURL(payload, {
      width: 220,
      margin: 2,
      color: { dark: '#16301f', light: '#ffffff' },
    })
      .then(url => {
        if (active) setPreviewQr(url)
      })
      .catch(() => {
        if (active) setPreviewQr('')
      })
    return () => { active = false }
  }, [form.promptpay_id])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await onSaveSettings(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pos-section-page">
      <div className="pos-settings-grid">
        <form onSubmit={handleSubmit} className="pos-panel">
          <div className="pos-panel-title">
            <Store size={18} />
            <span>ตั้งค่าข้อมูลร้าน &amp; พร้อมเพย์</span>
          </div>

          <div className="pos-form-grid">
            <label className="pos-field span-2">
              <span>ชื่อร้าน (แสดงบนหัวใบเสร็จ)</span>
              <input
                type="text"
                required
                value={form.store_name}
                onChange={e => setForm(f => ({ ...f, store_name: e.target.value }))}
              />
            </label>

            <label className="pos-field">
              <span>เบอร์โทรร้าน</span>
              <input
                type="text"
                value={form.store_phone}
                onChange={e => setForm(f => ({ ...f, store_phone: e.target.value }))}
              />
            </label>

            <label className="pos-field">
              <span>ที่อยู่ย่อบนใบเสร็จ</span>
              <input
                type="text"
                value={form.store_address}
                onChange={e => setForm(f => ({ ...f, store_address: e.target.value }))}
              />
            </label>

            <label className="pos-field">
              <span>เบอร์พร้อมเพย์ / เลขบัตรประชาชน (10 หรือ 13 หลัก)</span>
              <input
                type="text"
                value={form.promptpay_id}
                onChange={e => setForm(f => ({ ...f, promptpay_id: e.target.value }))}
                placeholder="0617856138"
              />
            </label>

            <label className="pos-field">
              <span>ชื่อบัญชีพร้อมเพย์</span>
              <input
                type="text"
                value={form.promptpay_name}
                onChange={e => setForm(f => ({ ...f, promptpay_name: e.target.value }))}
              />
            </label>

            <label className="pos-field span-2">
              <span>ข้อความท้ายใบเสร็จ</span>
              <input
                type="text"
                value={form.receipt_footer}
                onChange={e => setForm(f => ({ ...f, receipt_footer: e.target.value }))}
              />
            </label>

            <label className="pos-field span-2">
              <span>รหัสเชิญร้านสำหรับสมัคร POS (เว้นว่างไว้เพื่อปิดรับสมัคร)</span>
              <input
                type="text"
                value={form.staff_invite_code}
                onChange={e => setForm(f => ({ ...f, staff_invite_code: e.target.value }))}
                placeholder="เช่น 18A-POS-2569"
              />
            </label>
          </div>

          <div style={{ marginTop: 18 }}>
            <button type="submit" className="pos-btn pos-btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่า'}</span>
            </button>
          </div>
        </form>

        <div className="pos-panel pos-qr-preview-panel">
          <div className="pos-panel-title">
            <QrCode size={18} />
            <span>ตัวอย่าง PromptPay QR (ทดสอบยอด ฿100)</span>
          </div>
          {previewQr ? (
            <div className="pos-qr-box compact">
              <div className="pos-qr-badge">Thai QR PromptPay</div>
              <img src={previewQr} alt="PromptPay QR Preview" className="pos-qr-img" />
              <div className="pos-qr-name">{form.promptpay_name || form.store_name}</div>
              <div className="pos-qr-id">เลขพร้อมเพย์: {form.promptpay_id}</div>
              <p className="pos-qr-hint">
                ลองเปิดแอปธนาคารสแกนทดสอบได้เลย ระบบจะเติมยอด ฿100.00 ให้อัตโนมัติ
              </p>
            </div>
          ) : (
            <div className="pos-alert warn">
              กรุณากรอกเบอร์มือถือ 10 หลัก (ขึ้นต้นด้วย 0) หรือเลขบัตรประชาชน 13 หลัก
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
