import { memo } from 'react'
import { veggieSvg } from './veggies.js'

/* SVG มาจากค่าคงที่ใน veggies.js เท่านั้น ไม่มีข้อความจากผู้ใช้หรือฐานข้อมูล */
export default memo(function Veggie({ id, className = '' }) {
  return <span className={`sf-veggie ${className}`} dangerouslySetInnerHTML={{ __html: veggieSvg(id) }} />
})
