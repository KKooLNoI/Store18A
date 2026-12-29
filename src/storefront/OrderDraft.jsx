import { useEffect, useRef, useState } from 'react'
import Stepper from './Stepper.jsx'
import Veggie from './Veggie.jsx'
import { SHOP, baht, copyText, lineOrderUrl, orderMessage, telHref } from './shop.js'

/* ออเดอร์ที่เขียนตัวเองเป็นบับเบิลแชต: จอใหญ่อยู่ข้างหน้าเว็บ จอเล็กอยู่ใน OrderDialog */
export default function OrderDraft({ basket, foodDay, titleId, onClose }) {
  const [form, setForm] = useState({ name: '', address: '', note: '' })
  const [sent, setSent] = useState(null) // null | 'copied' | 'manual' | 'prefilled'
  const sentRef = useRef(null)
  const { lines, total } = basket
  const signature = lines.map(l => `${l.key}x${l.qty}`).join()

  // แก้ออเดอร์หลังคัดลอกแล้ว ต้องคัดลอกใหม่
  useEffect(() => { setSent(null) }, [signature])
  useEffect(() => { if (sent) sentRef.current?.scrollIntoView({ block: 'nearest' }) }, [sent])

  const message = orderMessage({ lines, total, foodDay, ...form })
  const set = k => e => { setSent(null); setForm(f => ({ ...f, [k]: e.target.value })) }

  async function send() {
    if (SHOP.lineOaId) {
      window.open(lineOrderUrl(message), '_blank', 'noopener')
      setSent('prefilled')
      return
    }
    setSent((await copyText(message)) ? 'copied' : 'manual')
  }

  return (
    <div className="sf-draft">
      <div className="sf-draft-hd">
        <h2 id={titleId}>ออเดอร์ของคุณ</h2>
        {onClose ? <button type="button" className="sf-text" onClick={onClose}>ปิด</button> : null}
      </div>

      {lines.length === 0 ? (
        <div className="sf-empty">
          <Veggie id="egg" />
          <p>ยังว่างอยู่เลย กด “เอา” ที่ผักตัวที่ชอบ แล้วข้อความสั่งของจะเขียนให้เองตรงนี้</p>
        </div>
      ) : (
        <>
          <div className="sf-bubble">
            <p>สวัสดีค่ะ/ครับ ขอสั่ง</p>
            <ul>
              {lines.map(l => (
                <li key={l.key}>
                  <div>
                    <strong>{l.name}</strong>
                    <span>{baht(l.price * l.qty)} บาท{l.kind === 'food' && foodDay ? ` รับวัน${foodDay.full}` : ''}</span>
                  </div>
                  <Stepper product={l} qty={l.qty} change={basket.change} />
                </li>
              ))}
            </ul>
            <p className="sf-total"><span>รวม</span><strong>{baht(total)} บาท</strong></p>
          </div>

          <div className="sf-fields">
            <label>ชื่อ<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
            <label>บ้านเลขที่ / ซอย<input value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
            <label className="wide">หมายเหตุ<input value={form.note} onChange={set('note')} placeholder="เช่น ไม่เผ็ด" /></label>
          </div>

          <div ref={sentRef}>
            {sent === 'copied' || sent === 'manual' ? (
              <div className="sf-sent" role="status">
                <p>
                  <strong>{sent === 'copied' ? 'คัดลอกออเดอร์แล้ว' : 'คัดลอกข้อความนี้'}</strong>{' '}
                  เปิด LINE แล้ววางในแชตร้านได้เลย ร้านจะตอบยืนยันกลับไป
                </p>
                {sent === 'manual' ? <textarea readOnly rows={6} value={message} onFocus={e => e.target.select()} aria-label="ข้อความออเดอร์" /> : null}
                <a className="sf-btn line" href={SHOP.lineUrl} target="_blank" rel="noreferrer">เปิดแชต LINE ของร้าน</a>
              </div>
            ) : (
              <button type="button" className="sf-btn line" onClick={send}>
                {sent === 'prefilled' ? 'เปิด LINE อีกครั้ง' : 'ส่งออเดอร์ทาง LINE'}
              </button>
            )}
          </div>
          <div className="sf-draft-ft">
            <a href={telHref(SHOP.phone)}>โทรสั่ง {SHOP.phone}</a>
            <button type="button" className="sf-text" onClick={basket.clear}>ล้างออเดอร์</button>
          </div>
        </>
      )}
    </div>
  )
}

export function OrderDialog({ open, onClose, ...props }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className="sf-dialog" onClose={onClose} aria-labelledby="dialog-title"
      onClick={e => { if (e.target === ref.current) onClose() }}>
      <OrderDraft {...props} titleId="dialog-title" onClose={onClose} />
    </dialog>
  )
}
