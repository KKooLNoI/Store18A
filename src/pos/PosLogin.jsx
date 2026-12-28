import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock, Mail, ArrowLeft, Store, AlertCircle } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'

export default function PosLogin({ accessError }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!supabase) return
    setError('')
    setLoading(true)
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (authErr) {
        if (authErr.message.includes('Invalid login credentials')) {
          setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง')
        } else {
          setError(authErr.message)
        }
      }
    } catch (err) {
      setError(err.message || 'ไม่สามารถเข้าสู่ระบบได้')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pos-login-page">
      <div className="pos-login-card">
        <div className="pos-login-brand">
          <div className="pos-login-logo">
            <Store size={28} />
          </div>
          <div>
            <h1>Store18A POS</h1>
            <p>ระบบขายหน้าร้าน &amp; สต็อก · ร้านค้าซอย 18A</p>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div className="pos-alert error">
            <AlertCircle size={18} />
            <span>ยังไม่ได้ตั้งค่า `VITE_SUPABASE_URL` และ `VITE_SUPABASE_PUBLISHABLE_KEY`</span>
          </div>
        )}

        {(error || accessError) && (
          <div className="pos-alert error">
            <AlertCircle size={18} />
            <span>{error || accessError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="pos-login-form">
          <label className="pos-field">
            <span>อีเมลเจ้าของร้าน</span>
            <div className="pos-input-icon">
              <Mail size={16} />
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="owner@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={loading || !isSupabaseConfigured}
              />
            </div>
          </label>

          <label className="pos-field">
            <span>รหัสผ่าน</span>
            <div className="pos-input-icon">
              <Lock size={16} />
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={loading || !isSupabaseConfigured}
              />
            </div>
          </label>

          <button
            type="submit"
            className="pos-btn pos-btn-primary pos-btn-lg"
            disabled={loading || !isSupabaseConfigured}
          >
            {loading ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบ POS'}
          </button>
        </form>

        <div className="pos-login-footer">
          <Link to="/" className="pos-back-link">
            <ArrowLeft size={15} />
            กลับไปหน้าเว็บหน้าร้าน
          </Link>
        </div>
      </div>
    </div>
  )
}
