import { useEffect, useMemo, useState } from 'react'

const KEY = 'store18a-basket'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
  } catch {
    return {}
  }
}

/* เก็บแค่ { key: จำนวน } ส่วนชื่อ/ราคาอ่านจากรายการสินค้าล่าสุดเสมอ */
export function useBasket(products) {
  const [qty, setQty] = useState(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(qty)) } catch { /* โหมดส่วนตัวเก็บไม่ได้ ใช้ต่อได้ปกติ */ }
  }, [qty])

  const lines = useMemo(
    () => products
      .filter(p => p.inStock && Number(qty[p.key]) > 0)
      .map(p => ({ ...p, qty: Math.min(Number(qty[p.key]), p.max) })),
    [products, qty],
  )

  const change = (product, delta) => setQty(prev => {
    const next = Math.max(0, Math.min(product.max, (Number(prev[product.key]) || 0) + delta))
    const copy = { ...prev }
    if (next === 0) delete copy[product.key]
    else copy[product.key] = next
    return copy
  })

  return {
    lines,
    count: lines.reduce((s, l) => s + l.qty, 0),
    total: lines.reduce((s, l) => s + l.qty * l.price, 0),
    qtyOf: key => lines.find(l => l.key === key)?.qty ?? 0,
    change,
    clear: () => setQty({}),
  }
}
