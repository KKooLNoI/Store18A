/* จับคู่ชื่อผักกับโมเดล 3D ผักที่ไม่มีในรายการจะใช้มัดผักใบเขียว */
const RULES = [
  ['chili', ['พริก']], ['tomato', ['มะเขือเทศ']], ['corn', ['ข้าวโพด']], ['lemongrass', ['ตะไคร้']],
  ['thaibasil', ['โหระพา', 'แมงลัก']], ['basil', ['กะเพรา', 'กระเพรา', 'สะระแหน่', 'ผักชี']],
  ['kale', ['คะน้า', 'กวางตุ้ง', 'กะหล่ำ', 'ผักกาด', 'ชะพลู']], ['morningglory', ['ผักบุ้ง']],
]
export const modelFor = name => RULES.find(([, words]) => words.some(w => name.includes(w)))?.[0] ?? 'morningglory'
