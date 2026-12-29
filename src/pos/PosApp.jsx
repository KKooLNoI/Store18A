import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  Package,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  RefreshCw,
  Store,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'
import PosLogin from './PosLogin.jsx'
import CashierView from './CashierView.jsx'
import InventoryView from './InventoryView.jsx'
import ReportsView from './ReportsView.jsx'
import SettingsView from './SettingsView.jsx'
import ReceiptModal from './ReceiptModal.jsx'
import '@fontsource/sarabun/400.css'
import '@fontsource/sarabun/600.css'
import '@fontsource/prompt/400.css'
import '@fontsource/prompt/500.css'
import '@fontsource/prompt/600.css'
import '@fontsource/prompt/700.css'
import '@fontsource/prompt/800.css'
import '@fontsource/prompt/900.css'
import './PosApp.css'

const TABS = [
  { key: 'cashier', label: 'ขายหน้าร้าน', icon: ShoppingBag },
  { key: 'inventory', label: 'สินค้า & สต็อก', icon: Package },
  { key: 'reports', label: 'รายงาน & บิล', icon: BarChart3 },
  { key: 'settings', label: 'ตั้งค่าร้าน', icon: Settings },
]

export default function PosApp() {
  const [authReady, setAuthReady] = useState(false)
  const [session, setSession] = useState(null)
  const [staff, setStaff] = useState(null)
  const [accessError, setAccessError] = useState('')
  const [passwordRecovery, setPasswordRecovery] = useState(false)

  const [tab, setTab] = useState('cashier')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [settings, setSettings] = useState(null)
  const [loadingData, setLoadingData] = useState(false)
  const [activeReceipt, setActiveReceipt] = useState(null)
  const [toast, setToast] = useState(null)

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  // Subscribe to Supabase Auth state
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null)
      setAuthReady(true)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true)
      }
      setSession(nextSession || null)
      setAccessError('')
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const loadAllData = useCallback(async () => {
    if (!supabase || !session?.user) return
    setLoadingData(true)
    try {
      // Verify staff permission
      const { data: staffRow, error: staffErr } = await supabase
        .from('pos_staff')
        .select('user_id, display_name, role')
        .eq('user_id', session.user.id)
        .maybeSingle()

      if (staffErr || !staffRow) {
        setStaff(null)
        setAccessError('บัญชีนี้ยังไม่ได้รับสิทธิ์เข้าใช้งานระบบ POS ของร้านค้าซอย 18A')
        return
      }
      setStaff(staffRow)
      setAccessError('')

      const [prodRes, ordRes, setRes] = await Promise.all([
        supabase
          .from('products')
          .select('*')
          .order('section', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false })
          .limit(300),
        supabase
          .from('pos_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle(),
      ])

      if (!prodRes.error && prodRes.data) setProducts(prodRes.data)
      if (!ordRes.error && ordRes.data) setOrders(ordRes.data)
      if (!setRes.error && setRes.data) setSettings(setRes.data)
    } finally {
      setLoadingData(false)
    }
  }, [session])

  useEffect(() => {
    if (session?.user) {
      loadAllData()
    } else {
      setStaff(null)
      setProducts([])
      setOrders([])
    }
  }, [session, loadAllData])

  async function handleSignOut() {
    if (!supabase) return
    await supabase.auth.signOut()
    setSession(null)
    setStaff(null)
  }

  async function handleCompleteSale({
    items,
    paymentMethod,
    cashGiven,
    discount,
    note,
    cashierName,
  }) {
    const { data, error } = await supabase.rpc('complete_pos_sale', {
      p_items: items,
      p_payment_method: paymentMethod,
      p_cash_given: cashGiven,
      p_discount: discount,
      p_note: note,
      p_cashier_name: cashierName,
    })
    if (error) throw new Error(error.message)
    setActiveReceipt(data)
    notify(`บันทึกบิล ${data.receipt_no} เรียบร้อย!`, 'success')
    loadAllData()
  }

  async function handleSaveProduct(payload) {
    const { id, ...fields } = payload
    const row = { ...fields, updated_at: new Date().toISOString() }
    if (id) {
      const { error } = await supabase.from('products').update(row).eq('id', id)
      if (error) throw new Error(error.message)
      notify(`บันทึก "${fields.name}" แล้ว`, 'success')
    } else {
      const { error } = await supabase.from('products').insert(row)
      if (error) throw new Error(error.message)
      notify(`เพิ่มสินค้า "${fields.name}" แล้ว`, 'success')
    }
    await loadAllData()
  }

  async function handleDeleteProduct(id, name) {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) {
      notify(error.message, 'error')
      return
    }
    notify(`ลบ "${name}" แล้ว`, 'success')
    await loadAllData()
  }

  async function handleQuickStock(product, delta) {
    const nextStock = Math.max(Number(product.stock || 0) + delta, 0)
    // Optimistic update
    setProducts(prev =>
      prev.map(p => (p.id === product.id ? { ...p, stock: nextStock } : p))
    )
    const { error } = await supabase
      .from('products')
      .update({ stock: nextStock, updated_at: new Date().toISOString() })
      .eq('id', product.id)

    if (error) {
      notify('อัปเดตสต็อกไม่สำเร็จ: ' + error.message, 'error')
      loadAllData()
    }
  }

  async function handleToggleStorefront(product) {
    const nextVal = !product.show_on_storefront
    setProducts(prev =>
      prev.map(p => (p.id === product.id ? { ...p, show_on_storefront: nextVal } : p))
    )
    const { error } = await supabase
      .from('products')
      .update({ show_on_storefront: nextVal, updated_at: new Date().toISOString() })
      .eq('id', product.id)

    if (error) {
      notify('อัปเดตการแสดงผลไม่สำเร็จ', 'error')
      loadAllData()
    } else {
      notify(
        nextVal
          ? `แสดง "${product.name}" บนหน้าเว็บแล้ว`
          : `ซ่อน "${product.name}" จากหน้าเว็บแล้ว`,
        'success'
      )
    }
  }

  async function handleVoidOrder(orderId) {
    const { error } = await supabase.rpc('void_pos_order', { p_order_id: orderId })
    if (error) {
      notify(error.message, 'error')
      return
    }
    notify('ยกเลิกบิลและคืนสต็อกสินค้าแล้ว', 'success')
    await loadAllData()
  }

  async function handleSaveSettings(nextSettings) {
    const { error } = await supabase
      .from('pos_settings')
      .update({ ...nextSettings, updated_at: new Date().toISOString() })
      .eq('id', 1)

    if (error) {
      notify('บันทึกการตั้งค่าไม่สำเร็จ: ' + error.message, 'error')
      return
    }
    setSettings(prev => ({ ...prev, ...nextSettings }))
    notify('บันทึกการตั้งค่าร้านเรียบร้อยแล้ว', 'success')
  }

  if (!authReady) {
    return (
      <div className="pos-loading-screen">
        <div className="pos-spinner" />
        <span>กำลังเชื่อมต่อระบบ POS...</span>
      </div>
    )
  }

  if (passwordRecovery || !session || (!staff && !loadingData)) {
    return (
      <PosLogin
        session={session}
        needsInvite={Boolean(session && !staff && !loadingData)}
        passwordRecovery={passwordRecovery}
        accessError={accessError}
        onJoinedStaff={loadAllData}
        onSignOut={handleSignOut}
        onRecoveryDone={() => {
          setPasswordRecovery(false)
          loadAllData()
        }}
      />
    )
  }

  const lowStockCount = products.filter(
    p => p.is_active && Number(p.stock) <= Number(p.low_stock_threshold ?? 5)
  ).length

  return (
    <div className="pos-shell">
      {/* Top Navigation Bar */}
      <header className="pos-topbar no-print">
        <div className="pos-brand">
          <div className="pos-brand-icon">
            <Store size={20} />
          </div>
          <div>
            <div className="pos-brand-name">Store18A POS</div>
            <div className="pos-brand-sub">{staff?.display_name || session.user.email}</div>
          </div>
        </div>

        <nav className="pos-nav" aria-label="เมนูระบบ POS">
          {TABS.map(t => {
            const Icon = t.icon
            return (
              <button
                key={t.key}
                type="button"
                className={`pos-nav-btn${tab === t.key ? ' active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                <Icon size={17} />
                <span>{t.label}</span>
                {t.key === 'inventory' && lowStockCount > 0 && (
                  <span className="pos-nav-badge">{lowStockCount}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="pos-top-actions">
          <button
            type="button"
            className="pos-icon-btn light"
            onClick={loadAllData}
            title="รีเฟรชข้อมูล"
            disabled={loadingData}
          >
            <RefreshCw size={17} className={loadingData ? 'spin' : ''} />
          </button>
          <Link to="/" className="pos-storefront-link" title="กลับไปหน้าเว็บลูกค้า">
            <ExternalLink size={15} />
            <span>หน้าร้าน</span>
          </Link>
          <button
            type="button"
            className="pos-icon-btn light"
            onClick={handleSignOut}
            title="ออกจากระบบ"
          >
            <LogOut size={17} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pos-main no-print">
        {tab === 'cashier' && (
          <CashierView
            products={products}
            settings={settings}
            cashierName={staff?.display_name || 'เจ้าของร้าน'}
            onCompleteSale={handleCompleteSale}
            onNotify={notify}
          />
        )}
        {tab === 'inventory' && (
          <InventoryView
            products={products}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onQuickStock={handleQuickStock}
            onToggleStorefront={handleToggleStorefront}
          />
        )}
        {tab === 'reports' && (
          <ReportsView
            orders={orders}
            onSelectReceipt={setActiveReceipt}
            onVoidOrder={handleVoidOrder}
          />
        )}
        {tab === 'settings' && (
          <SettingsView settings={settings} onSaveSettings={handleSaveSettings} />
        )}
      </main>

      {/* Receipt Modal (prints cleanly via @media print) */}
      {activeReceipt && (
        <ReceiptModal
          order={activeReceipt}
          settings={settings}
          onClose={() => setActiveReceipt(null)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`pos-toast ${toast.type} no-print`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  )
}
