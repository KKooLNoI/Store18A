/* ภาพวาดสินค้าใช้แทนรูป จนกว่าร้านจะใส่รูปจริงผ่าน POS */
import { castFor, veggieSvg } from './veggies.js'

const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false">${body}</svg>`
const label = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff"/><rect x="${x + 8}" y="${y + h * .3}" width="${w - 16}" height="7" rx="3.5" fill="${c}"/><rect x="${x + 16}" y="${y + h * .3 + 14}" width="${w - 32}" height="6" rx="3" fill="${c}" opacity=".45"/>`

const sack = (c, d) => wrap(`<path fill="${c}" d="M52 40h96q-6 12 2 24q12 60 4 112q-54 10 -108 0q-8 -52 4 -112q8 -12 2 -24z"/><path fill="${d}" d="M48 28h104v14h-104z"/>${label(66, 84, 68, 58, d)}`)
const pouch = (c, d) => wrap(`<path fill="${c}" d="M46 42h108v124h-108z"/><path fill="${d}" d="M42 32h116v16h-116zM42 160h116v14h-116z"/>${label(62, 72, 76, 54, d)}`)
const bottle = (c, cap, d = cap) => wrap(`<path fill="${cap}" d="M84 16h32v24h-32z"/><path fill="${c}" d="M86 40h28v16q24 10 24 36v78q0 14 -14 14h-48q-14 0 -14 -14v-78q0 -26 24 -36z"/>${label(62, 102, 76, 52, d)}`)
const pump = (c, d) => wrap(`<path fill="${d}" d="M70 18h42v10h-16v20h-14v-10h-12zM76 46h48v16h-48z"/><path fill="${c}" d="M68 62h64q12 4 12 18v90q0 14 -14 14h-60q-14 0 -14 -14v-90q0 -14 12 -18z"/>${label(68, 96, 64, 54, d)}`)
const carton = (c, d) => wrap(`<path fill="${d}" d="M62 50l14 -26h48l14 26z"/><path fill="${c}" d="M62 50h76v130h-76z"/><path fill="${d}" d="M62 150h76v30h-76z"/>${label(72, 74, 56, 54, d)}`)
const can = (c, d) => wrap(`<rect x="52" y="44" width="96" height="116" fill="${c}"/><ellipse cx="100" cy="160" rx="48" ry="14" fill="${c}"/><ellipse cx="100" cy="44" rx="48" ry="14" fill="#dfe5e8"/><ellipse cx="100" cy="44" rx="36" ry="9" fill="#b9c4c9"/>${label(66, 84, 68, 50, d)}`)
const eggs = () => wrap([0, 1].map(r => [0, 1, 2, 3].map(i => `<ellipse cx="${46 + i * 36}" cy="${84 + r * 34}" rx="17" ry="22" fill="${(i + r) % 2 ? '#e6a877' : '#f0bd90'}"/>`).join('')).join('') + '<path fill="#8a93a0" d="M20 118h160l-10 42h-140z"/><path fill="#a5aeba" d="M20 118h160l-3 12h-154z"/>')
const water = () => wrap([40, 82, 124].map(x => `<path fill="#3b8fd0" d="M${x + 11} 34h14v14h-14z"/><path fill="#bfe2f7" d="M${x + 9} 48h18q9 8 9 22v96h-36v-96q0 -14 9 -22z"/><path fill="#3b8fd0" d="M${x} 92h36v26h-36z"/>`).join(''))

const plate = food => wrap(`<ellipse cx="100" cy="112" rx="88" ry="62" fill="#dde5ea"/><ellipse cx="100" cy="106" rx="88" ry="62" fill="#fff"/><ellipse cx="100" cy="106" rx="66" ry="44" fill="#eef3f5"/>${food}`)
const bowl = (soup, food) => wrap(`<path fill="#2f6fa8" d="M18 88h164q-4 78 -56 84h-52q-52 -6 -56 -84z"/><ellipse cx="100" cy="88" rx="82" ry="34" fill="#4b8cc4"/><ellipse cx="100" cy="88" rx="71" ry="27" fill="${soup}"/>${food}`)
const o = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`
const curve = (d, c, w = 7) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`
const shrimp = (x, y) => curve(`M${x} ${y}q16 -18 26 0q4 14 -10 14`, '#e5532b', 10)
const leaf = (x, y) => `<path fill="#1f8f46" d="M${x} ${y}q12 -14 26 0q-14 12 -26 0z"/>`

const GOODS = [
  [/กะเพรา/, plate(o(76, 104, 42, 28, '#fff') + o(76, 100, 38, 24, '#f8f8f2') + o(134, 112, 32, 20, '#8a4b2c') + leaf(116, 104) + leaf(136, 116) + o(92, 90, 30, 19, '#fff') + o(92, 87, 12, 9, '#ffb81c'))],
  [/ต้มยำ(?=กุ้งน้ำ)|ต้มยำน้ำ/, bowl('#f7b25c', shrimp(56, 86) + shrimp(104, 78) + leaf(84, 98) + o(140, 94, 10, 7, '#f6e7cf') + o(50, 78, 6, 4, '#c92a1b'))],
  [/แกง/, bowl('#a9cf7c', o(70, 86, 15, 9, '#f6e7cf') + o(110, 94, 16, 9, '#f6e7cf') + o(132, 80, 8, 7, '#4f9a3e') + o(92, 78, 8, 7, '#4f9a3e') + leaf(52, 96))],
  [/ผัดไทย/, plate(['M54 110q20 -34 46 -6t44 -4', 'M58 122q26 -30 50 -6t38 -8', 'M62 98q26 -24 44 -2t36 -2'].map(d => curve(d, '#e3994b')).join('') + shrimp(70, 92) + shrimp(108, 86) + `<path fill="#9fce5a" d="M140 128q16 -4 20 -20q-20 2 -20 20z"/>`)],
  [/ส้มตำ|ตำ/, plate(['M56 112l44 -26', 'M70 122l50 -32', 'M92 124l46 -28', 'M62 98l40 20', 'M96 90l44 18'].map(d => curve(d, '#e9edb4', 6)).join('') + o(74, 106, 11, 9, '#e5402e') + o(126, 104, 11, 9, '#e5402e') + curve('M96 118l20 -6', '#3f9b47', 6) + o(104, 98, 5, 4, '#c98a4b'))],
  [/หมูปิ้ง|ข้าวเหนียว/, plate([74, 96, 118].map((y, i) => curve(`M${62 + i * 4} ${y + 6}l104 -12`, '#d9b380', 4) + [0, 1, 2].map(k => o(98 + k * 20 + i * 4, y + 2 - k * 2.4, 12, 8, '#a3552b')).join('')).join('') + o(56, 108, 24, 20, '#f6f4ea'))],
  [/ข้าวสารหอม|หอมมะลิ/, sack('#e9f2dc', '#2f8a45')],
  [/ข้าวสาร/, sack('#e6eef6', '#2f6fa8')],
  [/ไข่/, eggs()],
  [/มาม่า.*ต้มยำ/, pouch('#e5402e', '#a82416')],
  [/มาม่า|บะหมี่/, pouch('#f2a22c', '#b96a0a')],
  [/น้ำส้ม|น้ำผลไม้/, carton('#ffb648', '#e0761a')],
  [/ลูกอม|ขนม/, pouch('#f0cf7c', '#a8672a')],
  [/นม/, carton('#eef4fb', '#3b7fc4')],
  [/น้ำปลา/, bottle('#a8501c', '#d23a2a')],
  [/ซีอิ๊ว|ซอส/, bottle('#3e241b', '#e0a51a')],
  [/ล้างจาน/, pump('#bfe06a', '#3f8f3a')],
  [/แชมพู|สบู่/, pump('#f3a9c4', '#b93a6c')],
  [/ซักผ้า/, pouch('#6fb0ea', '#2a5fa3')],
  [/น้ำดื่ม/, water()],
  [/กระป๋อง/, can('#d8402f', '#a82416')],
]
const FOOD = GOODS[0][1], GROCERY = sack('#eeeae2', '#8a7a62')

export function artFor(kind, name) {
  if (kind === 'veg') return veggieSvg(castFor(name).id, true)
  return GOODS.find(([re]) => re.test(name))?.[1] ?? (kind === 'food' ? FOOD : GROCERY)
}
