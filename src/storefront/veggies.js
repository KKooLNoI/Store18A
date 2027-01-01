/* แก๊งผักยายศรี: ตัวละครแบบแบนวาดด้วย SVG ใช้ในคลิปโปรโมท ส่วนหน้าเว็บใช้แบบไม่มีหน้า (plain)
   ลำตัวคือก้านผัก ใบคือทรงผม แล้วตัดขอบขาวเหมือนสติกเกอร์ */
const INK = '#12331f'

const leaf = (x, y, len, w, rot, fill) =>
  `<path transform="translate(${x} ${y}) rotate(${rot})" fill="${fill}" d="M0 0C${w} ${-len * .25} ${w * .85} ${-len * .75} 0 ${-len}C${-w * .85} ${-len * .75} ${-w} ${-len * .25} 0 0Z"/>`
const line = (d, stroke = INK, w = 5) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`

const EYES = {
  dot: (x, y) => dot(x - 13, y, 4.6, INK) + dot(x + 13, y, 4.6, INK),
  happy: (x, y) => line(`M${x - 19} ${y + 2}q6 -9 12 0M${x + 7} ${y + 2}q6 -9 12 0`, INK, 4.5),
  wink: (x, y) => dot(x - 13, y, 4.6, INK) + line(`M${x + 7} ${y + 1}h12`, INK, 4.5),
  mad: (x, y) => dot(x - 12, y + 2, 4.6, INK) + dot(x + 12, y + 2, 4.6, INK) + line(`M${x - 21} ${y - 9}l13 6M${x + 21} ${y - 9}l-13 6`, INK, 4.5),
  cool: (x, y) => `<path fill="${INK}" d="M${x - 25} ${y - 7}h50v5q-2 11 -12 11t-11 -9h-4q-1 9 -11 9t-12 -11z"/>`,
  wow: (x, y) => dot(x - 14, y, 6.5, INK) + dot(x + 14, y, 6.5, INK) + dot(x - 12, y - 2, 2.2, '#fff') + dot(x + 16, y - 2, 2.2, '#fff'),
}
const MOUTH = {
  smile: (x, y) => line(`M${x - 8} ${y}q8 9 16 0`, INK, 4.5),
  open: (x, y) => `<path d="M${x - 9} ${y - 1}h18q0 13 -9 13t-9 -13z" fill="${INK}"/><path d="M${x - 5} ${y + 9}q5 -5 10 0q-5 5 -10 0z" fill="#ff7a6b"/>`,
  flat: (x, y) => line(`M${x - 7} ${y + 3}l14 -3`, INK, 4.5),
  grr: (x, y) => line(`M${x - 9} ${y + 5}q9 -9 18 0`, INK, 4.5),
  o: (x, y) => `<ellipse cx="${x}" cy="${y + 4}" rx="4.5" ry="6" fill="${INK}"/>`,
}
const face = (x, y, eyes, mouth, cheek = '#ff8f7d') =>
  `<g class="f"><ellipse cx="${x - 24}" cy="${y + 11}" rx="6" ry="4" fill="${cheek}"/><ellipse cx="${x + 24}" cy="${y + 11}" rx="6" ry="4" fill="${cheek}"/>` +
  EYES[eyes](x, y) + MOUTH[mouth](x, y + 12) + '</g>'

const legs = (x = 100, y = 190) => line(`M${x - 13} ${y}v22h-8M${x + 13} ${y}v22h8`)
const stems = (fill, dark, top = 104, half = 33) =>
  `<path fill="${fill}" d="M${100 - half} ${top}h${half * 2}l-4 78q-1 14 -14 14h${-(half * 2 - 36)}q-13 0 -14 -14z"/>` +
  line(`M${100 - half * .45} 182v10M${100 + half * .45} 182v10`, dark, 4)
const tie = (y, fill, half = 35) => `<rect x="${100 - half}" y="${y}" width="${half * 2}" height="13" rx="6.5" fill="${fill}"/>`

const G = '#1f9a4c', G2 = '#137a3a', G3 = '#57bf4b'

/* แต่ละตัว: limbs = แขนขา (อยู่หลังสุด), body = รูปทรงที่ใช้ตัดขอบขาว, top = หน้าและรายละเอียด */
const CAST = {
  morningglory: {
    limbs: legs() + line('M70 146L44 126M130 146L156 126'),
    body: [[-62, 70], [-40, 90], [-20, 102], [0, 108], [20, 102], [40, 90], [62, 70]].map(([r, l], i) => leaf(100 + r * .3, 112, l, 13, r, i % 2 ? G3 : G)).join('') +
      stems('#c3ea8e', '#8cc75a'),
    top: tie(106, '#f2432f') + face(100, 142, 'happy', 'open'),
  },
  basil: {
    limbs: legs() + line('M70 150L46 162M130 150L156 132'),
    body: [[-78, 62], [78, 62], [-46, 80], [46, 80], [-18, 92], [18, 92]].map(([r, l], i) => leaf(100 + r * .25, 112, l, 29, r, i % 4 < 2 ? G2 : G)).join('') + leaf(100, 114, 74, 27, 0, G3) +
      stems('#9ad06b', '#62a63e'),
    top: line('M100 104V58', '#2f9a3b', 4) + tie(106, '#ffd23b') + face(100, 142, 'dot', 'smile'),
  },
  thaibasil: {
    limbs: legs() + line('M70 148L48 132M130 148L152 162'),
    body: `<g fill="#a04fc4"><path d="M92 74h16l-3 -58q-5 -8 -10 0z"/><path transform="rotate(-24 100 100)" d="M93 74h14l-3 -46q-4 -7 -8 0z"/><path transform="rotate(24 100 100)" d="M93 74h14l-3 -46q-4 -7 -8 0z"/></g>` +
      [[-72, 70], [72, 70], [-42, 74], [42, 74], [-12, 66], [14, 66]].map(([r, l], i) => leaf(100 + r * .25, 112, l, 22, r, i % 4 < 2 ? G2 : G)).join('') +
      stems('#b77ad6', '#8443a6'),
    top: tie(106, '#ffd23b') + face(100, 142, 'wink', 'smile', '#ff9fc4'),
  },
  kale: {
    limbs: legs() + line('M70 154L50 138L66 128M130 154L150 138L134 128'),
    body: `<path fill="${G2}" d="M100 14c14 -10 30 -4 33 8c16 -4 28 8 25 22c14 4 18 22 7 32c4 16 -10 28 -24 24c-8 12 -24 14 -41 14s-33 -2 -41 -14c-14 4 -28 -8 -24 -24c-11 -10 -7 -28 7 -32c-3 -14 9 -26 25 -22c3 -12 19 -18 33 -8z"/>` +
      stems('#d4eebc', '#a5cf86', 100, 31),
    top: line('M100 104V38M100 84L72 60M100 84L128 60M100 62L84 46M100 62L116 46', '#8fd08a', 5) + tie(104, '#f2432f', 33) + face(100, 143, 'cool', 'flat'),
  },
  chili: {
    limbs: line('M88 186v26h-8M106 188v24h8M66 122L42 142M134 122L158 104'),
    body: `<path fill="${G2}" d="M96 40q-2 -18 14 -28l9 8q-10 8 -9 22z"/><path fill="#f2432f" d="M62 66q38 -22 76 0q6 58 -16 98q-14 26 -46 34q-8 1 -6 -7q10 -12 6 -30q-16 -46 -14 -95z"/><path fill="${G}" d="M56 70q2 -34 44 -34t44 34q-11 9 -22 1q-11 9 -22 1q-11 8 -22 -1q-11 8 -22 -1z"/>`,
    top: line('M124 96q2 26 -6 46', '#ff8a77', 6) + face(98, 108, 'mad', 'grr', '#c4261a'),
  },
  tomato: {
    limbs: line('M84 188v24h-8M116 188v24h8M28 136L8 118M172 136L192 118'),
    body: `<path fill="#f2432f" d="M100 66c46 -16 80 10 80 56c0 44 -34 72 -80 72s-80 -28 -80 -72c0 -46 34 -72 80 -56z"/>` +
      [[-80, 46], [80, 46], [-38, 44], [38, 44], [0, 40]].map(([r, l]) => leaf(100, 74, l, 11, r, G)).join(''),
    top: line('M40 112q2 -14 12 -22', '#ff8a77', 7) + face(100, 128, 'wow', 'open', '#c4261a'),
  },
  lemongrass: {
    limbs: line('M86 192v20h-8M114 192v20h8M72 150L50 164M128 150L150 164'),
    body: [[-30, 88], [-12, 98], [8, 101], [30, 88]].map(([r, l], i) => leaf(100 + r * .5, 110, l, 9, r, i % 2 ? G3 : '#8ccf52')).join('') +
      `<path fill="#f3f7d8" d="M74 104h52q4 40 8 72q2 20 -16 20q-9 0 -18 -6q-9 6 -18 6q-18 0 -16 -20q4 -32 8 -72z"/><path fill="#d9ecab" d="M74 104h52l2 20h-56z"/>`,
    top: tie(112, '#f2432f', 30) + face(100, 150, 'happy', 'smile'),
  },
  corn: {
    limbs: line('M88 190v22h-8M112 190v22h8M56 150L34 130M144 150L166 130'),
    body: `<path fill="#ffd23b" d="M100 12c30 0 42 42 42 86s-14 92 -42 92s-42 -48 -42 -92s12 -86 42 -86z"/><path fill="${G}" d="M50 104q-2 74 50 92q-6 -58 -50 -92z"/><path fill="${G}" d="M150 104q2 74 -50 92q6 -58 50 -92z"/>`,
    top: `<g fill="#f0ae12">${[[34, [88, 112]], [52, [76, 100, 124]], [70, [70, 88, 112, 130]]].flatMap(([y, xs]) => xs.map(x => `<ellipse cx="${x}" cy="${y}" rx="7" ry="6"/>`)).join('')}</g>` + face(100, 108, 'dot', 'open'),
  },
  egg: {
    limbs: line('M84 182v28h-8M116 182v28h8M32 138L10 150M170 126L192 108'),
    body: `<path fill="#fff" d="M52 72c10 -30 44 -22 60 -30c26 -12 52 10 48 34c26 10 28 46 6 60c-2 34 -36 34 -54 50c-22 12 -40 -8 -58 -8c-30 -2 -34 -36 -22 -50c-12 -22 -2 -50 20 -56z"/>`,
    top: dot(102, 118, 45, '#ffb81c') + line('M74 100q8 -14 22 -16', '#ffe08a', 7) + face(102, 116, 'happy', 'open', '#f2762f'),
  },
}

export const VEGGIE_IDS = Object.keys(CAST)

/* plain = ภาพผักเฉยๆ สำหรับการ์ดสินค้า ไม่มีหน้า แขนขา และขอบขาว */
export function veggieSvg(id, plain = false) {
  const c = CAST[id] ?? CAST.basil
  if (plain) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 2 204 204" aria-hidden="true" focusable="false">${c.body}${c.top.replace(/<g class="f">.*?<\/g>/, '')}</svg>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -4 212 226" aria-hidden="true" focusable="false">` +
    `<g class="cut" stroke="#fff" stroke-width="13" stroke-linejoin="round">${c.body}</g>${c.limbs}${c.body}${c.top}</svg>`
}

/* ชื่อสินค้าจาก POS → ตัวละครกับคำพูด ผักที่ไม่รู้จักได้ตัวใบเขียว และใช้คำอธิบายจาก POS แทนคำพูด */
const RULES = [
  [/ผักบุ้ง/, 'morningglory', 'ไฟแดงแรงๆ จัดมา'],
  [/กะเพรา/, 'basil', 'ไม่มีเราก็ไม่ใช่กะเพรา'],
  [/โหระพา|แมงลัก|สะระแหน่/, 'thaibasil', 'แกงเขียวหวานเรียกหา'],
  [/คะน้า|กวางตุ้ง|ผักกาด|กะหล่ำ/, 'kale', 'หมูกรอบรออยู่'],
  [/พริก/, 'chili', 'ตัวเล็ก แต่เอาเรื่อง'],
  [/มะเขือเทศ/, 'tomato', 'ส้มตำขาดเราได้ไง'],
  [/ตะไคร้|ต้นหอม|กุยช่าย/, 'lemongrass', 'ต้มยำหม้อนี้ต้องมีเรา'],
  [/ข้าวโพด/, 'corn', 'ต้มก็หวาน ย่างก็หอม'],
]
const EXACT = new Set(['ผักบุ้ง', 'กะเพรา', 'โหระพา', 'คะน้า', 'พริกขี้หนู', 'มะเขือเทศ', 'ตะไคร้', 'ข้าวโพดหวาน'])

export function castFor(name) {
  const hit = RULES.find(([re]) => re.test(name))
  return { id: hit?.[1] ?? 'basil', quip: hit && EXACT.has(name.trim()) ? hit[2] : null }
}
