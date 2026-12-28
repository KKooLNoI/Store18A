import { useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'
import { STORE_PRODUCTS, VEGGIE_LIST, MENU_ITEMS } from '../data.js'
import { formatBaht } from '../lib/promptpay.js'

function parseColorPair(colorStr, fallback = ['#dcfce7', '#bbf7d0']) {
  if (!colorStr || typeof colorStr !== 'string') return fallback
  const parts = colorStr.split(',').map(s => s.trim()).filter(Boolean)
  if (parts.length >= 2) return [parts[0], parts[1]]
  return fallback
}

function mapStoreProduct(row) {
  return {
    id: row.id,
    emoji: row.emoji || '🏪',
    img: row.image_url || null,
    name: row.name,
    unit: row.unit || row.category || '',
    price: formatBaht(row.price),
    numericPrice: Number(row.price || 0),
    cat: row.category || 'อื่นๆ',
    tag: row.tag || null,
    color: row.color || '#dcfce7,#bbf7d0',
    stock: Number(row.stock ?? 0),
    inStock: Number(row.stock ?? 0) > 0,
  }
}

function mapVeggieProduct(row) {
  const [from, to] = parseColorPair(row.color, ['#dcfce7', '#bbf7d0'])
  const unitSuffix = row.unit ? `/${row.unit}` : ''
  return {
    id: row.id,
    emoji: row.emoji || '🥬',
    img: row.image_url || null,
    name: row.name,
    desc: row.description || 'ผักสดเก็บเช้าจากสวนยายศรี ปลอดสารพิษ',
    price: `${formatBaht(row.price)}${unitSuffix}`,
    numericPrice: Number(row.price || 0),
    tag: row.tag || 'ปลูกเอง',
    from,
    to,
    stock: Number(row.stock ?? 0),
    inStock: Number(row.stock ?? 0) > 0,
  }
}

function mapMenuProduct(row) {
  return {
    id: row.id,
    emoji: row.emoji || '🍛',
    img: row.image_url || null,
    name: row.name,
    desc: row.description || 'ทำสดใหม่ทุกวันอังคารและพฤหัสบดี',
    price: formatBaht(row.price),
    numericPrice: Number(row.price || 0),
    spicy: Number(row.spicy || 0),
    tag: row.tag || null,
    stock: Number(row.stock ?? 0),
    inStock: Number(row.stock ?? 0) > 0,
  }
}

export function useStorefrontCatalog() {
  const [catalog, setCatalog] = useState({
    storeProducts: STORE_PRODUCTS.map(p => ({ ...p, inStock: true })),
    veggieList: VEGGIE_LIST,
    menuItems: MENU_ITEMS,
    isLive: false,
  })

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    let cancelled = false

    async function load() {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, stock, category, section, unit, emoji, description, tag, color, spicy, image_url, is_active, show_on_storefront')
        .eq('is_active', true)
        .eq('show_on_storefront', true)
        .order('id', { ascending: true })

      if (cancelled || error || !data || data.length === 0) return

      const storeRows = data.filter(r => (r.section || 'store') === 'store')
      const veggieRows = data.filter(r => r.section === 'veggie')
      const menuRows = data.filter(r => r.section === 'menu')

      setCatalog({
        storeProducts: storeRows.length > 0 ? storeRows.map(mapStoreProduct) : STORE_PRODUCTS.map(p => ({ ...p, inStock: true })),
        veggieList: veggieRows.length > 0 ? veggieRows.map(mapVeggieProduct) : VEGGIE_LIST,
        menuItems: menuRows.length > 0 ? menuRows.map(mapMenuProduct) : MENU_ITEMS,
        isLive: true,
      })
    }

    load()
    return () => { cancelled = true }
  }, [])

  return catalog
}
