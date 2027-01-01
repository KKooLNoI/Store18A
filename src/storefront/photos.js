/* รูปถ่ายสินค้าใน public/goods ใช้เมื่อสินค้ายังไม่มีรูปจาก POS
   รูปที่ร้านถ่ายเองไม่ต้องใส่เครดิต รูปจากที่อื่นต้องมี by, lic, licurl, page */
const PHOTOS = [
  { re: /ผักบุ้ง/, file: 'morningglory', what: 'ผักบุ้ง' },
  { re: /โหระพา/, file: "thaibasil", what: "โหระพา", by: "ผู้ใช้ Wikimedia Commons", lic: "CC BY-SA 3.0", licurl: "http://creativecommons.org/licenses/by-sa/3.0/", page: "https://commons.wikimedia.org/wiki/File:Thai_basil.jpg" },
  { re: /คะน้า/, file: "kale", what: "คะน้า", by: "LRAIEMCOW Har", lic: "CC BY-SA 4.0", licurl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:HK_WCD_%E7%81%A3%E4%BB%94_Wan_Chai_%E6%98%A5%E5%9C%92%E8%A1%97_Spring_Garden_Lane_shop_Kai_Bo_Food_Supermarket_vegetable_July_2021_SS2.jpg" },
  { re: /ข้าวโพด/, file: "corn", what: "ข้าวโพดหวาน", by: "Undeka 11", lic: "CC BY-SA 4.0", licurl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Boiled_sweet_corn_on_the_cob_in_Indonesia.jpg" },
  { re: /ต้มยำ(?=กุ้งน้ำ)|ต้มยำน้ำ/, file: "tomyum", what: "ต้มยำกุ้ง", by: "Takeaway", lic: "CC BY-SA 3.0", licurl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:Tom_yam_kung_maphrao_on_nam_khon.jpg" },
  { re: /แกงเขียวหวาน/, file: "greencurry", what: "แกงเขียวหวาน", by: "Guilhem Vellut from Paris, France", lic: "CC BY 2.0", licurl: "https://creativecommons.org/licenses/by/2.0", page: "https://commons.wikimedia.org/wiki/File:Green_Curry,_Siam_House,_Paris_002.jpg" },
  { re: /หมูปิ้ง/, file: "mooping", what: "หมูปิ้ง", by: "Phoebus 28", lic: "CC BY-SA 4.0", licurl: "https://creativecommons.org/licenses/by-sa/4.0", page: "https://commons.wikimedia.org/wiki/File:Mu_ping.jpg" },
  { re: /น้ำส้ม(?!สายชู)/, file: "orange", what: "น้ำส้ม", by: "Agency of the United States Department of Agriculture Edited Version by: Arad", lic: "Public domain", licurl: "https://commons.wikimedia.org/wiki/File:Orange_juice_1_edit1.jpg", page: "https://commons.wikimedia.org/wiki/File:Orange_juice_1_edit1.jpg" },
  { re: /ขนมปังกรอบ/, file: "cracker", what: "ขนมปังกรอบ", by: "Fumikas Sagisavas", lic: "CC0", licurl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", page: "https://commons.wikimedia.org/wiki/File:Tuc_air_crackers.jpg" },
  { re: /ลูกอม/, file: "candy", what: "ลูกอม", by: "Adam Zivner", lic: "CC BY-SA 3.0", licurl: "https://creativecommons.org/licenses/by-sa/3.0", page: "https://commons.wikimedia.org/wiki/File:HardCandy.jpg" },
]

export const photoFor = name => {
  const hit = PHOTOS.find(p => p.re.test(name))
  return hit ? `/goods/${hit.file}.webp` : null
}

export const PHOTO_CREDITS = PHOTOS.filter(p => p.page)
