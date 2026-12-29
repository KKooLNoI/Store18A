export default function Stepper({ product, qty, change, addLabel = 'ใส่ตะกร้า' }) {
  if (!product.inStock) return <span className="sf-out">วันนี้หมดแล้ว</span>
  if (qty === 0) {
    return (
      <button type="button" className="sf-add" onClick={() => change(product, 1)}
        aria-label={`${addLabel} ${product.name}`}>
        {addLabel}
      </button>
    )
  }
  return (
    <div className="sf-stepper" role="group" aria-label={`จำนวน ${product.name}`}>
      <button type="button" onClick={() => change(product, -1)} aria-label={`ลด ${product.name}`}>−</button>
      <output>{qty}</output>
      <button type="button" onClick={() => change(product, 1)} disabled={qty >= product.max}
        aria-label={`เพิ่ม ${product.name}`}>+</button>
    </div>
  )
}
