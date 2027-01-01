/* ข้อมูลร้าน + ตัวช่วยเรื่องวันเวลาและออเดอร์ */
import { MENU_DAYS, WEEK_DAYS } from '../data.js'

export const SHOP = {
  name: 'ร้านค้าซอย 18A',
  lineUrl: 'https://lin.ee/xj7q0Ih',
  // ใส่ LINE Official Account ID (เช่น '@abc1234') แล้วข้อความออเดอร์จะถูกกรอกในแชตให้เลย
  // ถ้าเว้นว่าง เว็บจะคัดลอกออเดอร์ให้ลูกค้าไปวางในแชตเอง
  lineOaId: '',
  phone: '061-785-6138',
  phone2: '02-924-0301',
  mapUrl: 'https://maps.app.goo.gl/bzfEFdMYA8ME1skW8',
  openHour: 5,
  closeHour: 19,
}

export const telHref = phone => `tel:${phone.replace(/\D/g, '')}`

/* เวลาไทยเสมอ ไม่ว่าลูกค้าจะเปิดเว็บจากเขตเวลาไหน */
export function bangkokNow(date = new Date()) {
  const t = new Date(date.getTime() + 7 * 3600 * 1000)
  return { day: t.getUTCDay(), hour: t.getUTCHours() }
}

export function shopStatus({ hour }) {
  if (hour >= SHOP.openHour && hour < SHOP.closeHour) {
    return { open: true, text: `เปิดอยู่ ถึง ${SHOP.closeHour}:00 น.` }
  }
  const when = hour < SHOP.openHour ? 'วันนี้' : 'พรุ่งนี้'
  return { open: false, text: `ปิดแล้ว เปิด${when} 05:00 น.` }
}

/* วันขายอาหารรอบถัดไป (นับวันนี้ด้วยถ้าร้านยังไม่ปิด) */
export function nextFoodDay({ day, hour }) {
  for (let diff = 0; diff <= 7; diff++) {
    const d = (day + diff) % 7
    if (!MENU_DAYS.includes(d)) continue
    if (diff === 0 && hour >= SHOP.closeHour) continue
    const full = WEEK_DAYS.find(w => w.d === d).full
    return { d, diff, full, label: diff === 0 ? 'วันนี้' : diff === 1 ? `พรุ่งนี้ (วัน${full})` : `วัน${full}` }
  }
  return null
}

export const baht = n => n.toLocaleString('th-TH', { maximumFractionDigits: 2 })

export function orderMessage({ lines, total, foodDay, name, address, note }) {
  const row = l => `- ${l.name} x${l.qty} (${l.unit}) = ${baht(l.price * l.qty)} บาท`
  const veg = lines.filter(l => l.kind === 'veg')
  const food = lines.filter(l => l.kind === 'food')
  const store = lines.filter(l => l.kind === 'store')
  return [
    'สวัสดีค่ะ/ครับ ขอสั่งของจากเว็บร้านค้าซอย 18A',
    veg.length ? `\nผักสด\n${veg.map(row).join('\n')}` : '',
    food.length ? `\nอาหาร (รับวัน${foodDay?.full ?? 'อังคาร/พฤหัสบดี'})\n${food.map(row).join('\n')}` : '',
    store.length ? `\nของชำ\n${store.map(row).join('\n')}` : '',
    `\nรวม ${baht(total)} บาท`,
    name && `ชื่อ: ${name}`,
    address && `ส่งที่: ${address}`,
    note && `หมายเหตุ: ${note}`,
  ].filter(Boolean).join('\n')
}

export function lineOrderUrl(message) {
  return SHOP.lineOaId
    ? `https://line.me/R/oaMessage/${encodeURIComponent(SHOP.lineOaId)}/?${encodeURIComponent(message)}`
    : SHOP.lineUrl
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
