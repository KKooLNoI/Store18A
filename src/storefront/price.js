/* '฿20/กก.' → { price: 20, unit: 'กก.' } */
export function splitPrice(item, fallbackUnit) {
  const [head, ...rest] = String(item.price).replace('฿', '').split('/')
  const parsed = Number(head.replace(/,/g, ''))
  return {
    price: Number(item.numericPrice ?? parsed) || 0,
    unit: rest.join('/').trim() || fallbackUnit,
  }
}
