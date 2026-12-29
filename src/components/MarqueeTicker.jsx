import './MarqueeTicker.css'

const ITEMS = [
  { emoji:'🍛', label:'ข้าวกะเพราหมูสับไข่ดาว' },
  { emoji:'🍲', label:'ต้มยำกุ้งน้ำข้น' },
  { emoji:'🥬', label:'ผักบุ้งสด' },
  { emoji:'🌿', label:'กะเพราสวน' },
  { emoji:'🌱', label:'โหระพาปลอดสาร' },
  { emoji:'🍗', label:'แกงเขียวหวานไก่' },
  { emoji:'🥦', label:'คะน้าอินทรีย์' },
  { emoji:'🌶️', label:'พริกขี้หนูสด' },
  { emoji:'🍜', label:'ผัดไทยกุ้งสด' },
  { emoji:'🥗', label:'ส้มตำไทยรสแซ่บ' },
  { emoji:'🍅', label:'มะเขือเทศคัดเกรด' },
  { emoji:'🌽', label:'ข้าวโพดหวาน' },
  { emoji:'🍢', label:'ข้าวเหนียวหมูปิ้ง' },
  { emoji:'🌿', label:'ตะไคร้หอม' },
]

export default function MarqueeTicker() {
  const doubled = [...ITEMS, ...ITEMS]
  return (
    <div className="marquee-wrap">
      <div className="marquee-track">
        {doubled.map((it, i) => (
          <span key={i} className="marquee-chip">
            <span className="mq-emoji">{it.emoji}</span>
            <span className="mq-label">{it.label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
