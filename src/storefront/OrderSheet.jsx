import { useEffect, useRef, useState } from 'react'
import Stepper from './Stepper.jsx'
import { SHOP, baht, copyText, lineOrderUrl, orderMessage, telHref } from './shop.js'

export default function OrderSheet({ open, onClose, basket, foodDay }) {
  const ref = useRef(null)
  const [form, setForm] = useState({ name: '', address: '', note: '' })
  const [sent, setSent] = useState(null) // null | 'copied' | 'manual' | 'prefilled'

  useEffect(() => {
    const d = ref.current
    if (open && !d.open) { setSent(null); d.showModal() }
    if (!open && d.open) d.close()
  }, [open])

  // บนจอเล็กปุ่มเปิด LINE อยู่ใต้ขอบจอ เลื่อนขึ้นมาให้เห็น
  useEffect(() => {
    if (sent) ref.current.scrollTo({ top: ref.current.scrollHeight })
  }, [sent])

  const message = orderMessage({ ...basket, ...form, foodDay })
  const set = k => e => { setSent(null); setForm(f => ({ ...f, [k]: e.target.value })) }

  // เปิดแท็บก่อน แล้วค่อยคัดลอก ไม่งั้นมือถือบางรุ่นบล็อกหน้าต่างใหม่
  async function send() {
    const copying = copyText(message)
    if (SHOP.lineOaId) {
      window.open(lineOrderUrl(message), '_blank', 'noopener')
      setSent('prefilled')
      return
    }
    setSent((await copying) ? 'copied' : 'manual')
  }

  return (
    <dialog ref={ref} className="sf-sheet" onClose={onClose} aria-labelledby="sheet-title"
      onClick={e => { if (e.target === ref.current) onClose() }}>
      <div className="sf-sheet-in">
        <div className="sf-sheet-hd">
          <h2 id="sheet-title">ตะกร้าของคุณ</h2>
          <button type="button" className="sf-close" onClick={onClose}>ปิด</button>
        </div>

        {basket.lines.length === 0 ? (
          <p>ยังไม่มีของในตะกร้า ปิดหน้านี้แล้วแตะ “ใส่ตะกร้า” ที่ป้ายราคาได้เลย</p>
        ) : (
          <>
            <ul className="sf-lines">
              {basket.lines.map(l => (
                <li key={l.key}>
                  <div>
                    <strong>{l.name}</strong>
                    <span>{baht(l.price)} บาท / {l.unit}{l.kind === 'food' && foodDay ? `, รับวัน${foodDay.full}` : ''}</span>
                  </div>
                  <Stepper product={l} qty={l.qty} change={(p, d) => { setSent(null); basket.change(p, d) }} />
                </li>
              ))}
            </ul>
            <p className="sf-total"><span>รวม ส่งฟรีในหมู่บ้าน</span><strong>{baht(basket.total)} บาท</strong></p>

            <div className="sf-fields">
              <label>ชื่อ<input value={form.name} onChange={set('name')} autoComplete="name" /></label>
              <label>บ้านเลขที่ / ซอย<input value={form.address} onChange={set('address')} autoComplete="street-address" /></label>
              <label>หมายเหตุ<input value={form.note} onChange={set('note')} placeholder="เช่น ไม่เผ็ด, ส่งก่อน 7 โมง" /></label>
            </div>

            {(sent === 'copied' || sent === 'manual') ? (
              <div className="sf-sent" role="status">
                <p>
                  <strong>{sent === 'copied' ? 'คัดลอกออเดอร์แล้ว' : 'คัดลอกข้อความนี้'}</strong>{' '}
                  เปิด LINE แล้ววางในแชตร้านได้เลย ร้านจะตอบยืนยันกลับไป
                </p>
                {sent === 'manual' && <textarea readOnly rows={7} value={message} onFocus={e => e.target.select()} aria-label="ข้อความออเดอร์" />}
                <a className="sf-btn line" href={SHOP.lineUrl} target="_blank" rel="noreferrer">เปิดแชต LINE ของร้าน</a>
              </div>
            ) : (
              <button type="button" className="sf-btn line" onClick={send}>
                {sent === 'prefilled' ? 'เปิด LINE อีกครั้ง' : 'ส่งออเดอร์ทาง LINE'}
              </button>
            )}
            <div className="sf-sheet-ft">
              <a href={telHref(SHOP.phone)}>หรือโทรสั่ง {SHOP.phone}</a>
              <button type="button" onClick={basket.clear}>ล้างตะกร้า</button>
            </div>
          </>
        )}
      </div>
    </dialog>
  )
}
