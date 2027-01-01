/* รูปถ่ายสินค้าใน public/goods ใช้เมื่อสินค้ายังไม่มีรูปจาก POS
   รูปที่ร้านถ่ายเองไม่ต้องใส่เครดิต รูปจากที่อื่นต้องมี by, lic, licurl, page */
const PHOTOS = [
  { re: /ผักบุ้ง/, file: 'morningglory', what: 'ผักบุ้ง' },
]

export const photoFor = name => {
  const hit = PHOTOS.find(p => p.re.test(name))
  return hit ? `/goods/${hit.file}.webp` : null
}

export const PHOTO_CREDITS = PHOTOS.filter(p => p.page)
