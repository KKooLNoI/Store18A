import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Lock,
  Mail,
  ArrowLeft,
  Store,
  AlertCircle,
  CheckCircle2,
  User,
  KeyRound,
  LogOut,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase.js'

export default function PosLogin({
  session,
  needsInvite,
  passwordRecovery,
  accessError,
  onJoinedStaff,
  onSignOut,
  onRecoveryDone,
}) {
  const [mode, setMode] = useState('login') // 'login' | 'signup' | 'forgot'
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [inviteCode, setInviteCode] = useState(() => {
    try {
      return sessionStorage.getItem('store18a_invite_code') || ''
    } catch {
      return ''
    }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function switchMode(next) {
    setMode(next)
    setError('')
    setNotice('')
  }

  async function handleLogin(e) {
    e.preventDefault()
    if (!supabase) return
    setError('')
    setNotice('')
    setLoading(true)
    try {
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (authErr) {
        if (authErr.message.includes('Invalid login credentials')) {
          setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง')
        } else if (authErr.message.includes('Email not confirmed')) {
          setError('กรุณากดยืนยันลิงก์ในอีเมลของคุณก่อนเข้าสู่ระบบ')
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

  async function handleSignup(e) {
    e.preventDefault()
    if (!supabase) return
    setError('')
    setNotice('')

    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร')
      return
    }
    if (!inviteCode.trim()) {
      setError('กรุณากรอกรหัสเชิญร้านเพื่อยืนยันสิทธิ์พนักงาน/เจ้าของร้าน')
      return
    }

    setLoading(true)
    try {
      const cleanName = displayName.trim() || email.trim().split('@')[0]
      const cleanCode = inviteCode.trim()

      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: cleanName },
          emailRedirectTo: `${window.location.origin}/pos`,
        },
      })
      if (signUpErr) {
        if (signUpErr.message.toLowerCase().includes('already registered')) {
          setError('อีเมลนี้สมัครไว้แล้ว กรุณาสลับไปหน้า "เข้าสู่ระบบ" หรือกด "ลืมรหัสผ่าน"')
        } else {
          setError(signUpErr.message)
        }
        return
      }

      // If Supabase returned an active session immediately (email confirm disabled), join POS staff right away
      if (data?.session) {
        const { error: joinErr } = await supabase.rpc('join_pos_with_invite_code', {
          p_invite_code: cleanCode,
          p_display_name: cleanName,
        })
        if (joinErr) {
          setError(joinErr.message)
          return
        }
        try { sessionStorage.removeItem('store18a_invite_code') } catch { /* ignore */ }
        if (onJoinedStaff) await onJoinedStaff()
        return
      }

      // Email confirmation required
      try { sessionStorage.setItem('store18a_invite_code', cleanCode) } catch { /* ignore */ }
      setNotice(
        'สมัครสมาชิกสำเร็จ! กรุณาเปิดอีเมลของคุณแล้วกดลิงก์ยืนยัน จากนั้นกลับมาเข้าสู่ระบบและกรอกรหัสเชิญร้านเพื่อเข้าใช้งาน POS ครับ'
      )
      setMode('login')
    } catch (err) {
      setError(err.message || 'ไม่สามารถสมัครสมาชิกได้')
    } finally {
      setLoading(false)
    }
  }

  async function handleJoinWithCode(e) {
    e.preventDefault()
    if (!supabase) return
    setError('')
    setNotice('')
    if (!inviteCode.trim()) {
      setError('กรุณากรอกรหัสเชิญร้าน')
      return
    }
    setLoading(true)
    try {
      const cleanName =
        displayName.trim() ||
        session?.user?.user_metadata?.full_name ||
        session?.user?.email?.split('@')[0] ||
        'พนักงานร้าน 18A'
      const { error: joinErr } = await supabase.rpc('join_pos_with_invite_code', {
        p_invite_code: inviteCode.trim(),
        p_display_name: cleanName,
      })
      if (joinErr) {
        setError(joinErr.message)
        return
      }
      try { sessionStorage.removeItem('store18a_invite_code') } catch { /* ignore */ }
      if (onJoinedStaff) await onJoinedStaff()
    } catch (err) {
      setError(err.message || 'ยืนยันรหัสเชิญร้านไม่สำเร็จ')
    } finally {
      setLoading(false)
    }
  }

  async function handleForgot(e) {
    e.preventDefault()
    if (!supabase) return
    setError('')
    setNotice('')
    setLoading(true)
    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/pos`,
      })
      if (resetErr) {
        setError(resetErr.message)
        return
      }
      setNotice('ส่งลิงก์รีเซ็ตรหัสผ่านไปที่อีเมลของคุณแล้ว กรุณาตรวจสอบกล่องข้อความ (หรือโฟลเดอร์ Spam) ครับ')
    } catch (err) {
      setError(err.message || 'ไม่สามารถส่งลิงก์รีเซ็ตรหัสผ่านได้')
    } finally {
      setLoading(false)
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault()
    if (!supabase) return
    setError('')
    if (newPassword.length < 6) {
      setError('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร')
      return
    }
    setLoading(true)
    try {
      const { error: updErr } = await supabase.auth.updateUser({ password: newPassword })
      if (updErr) {
        setError(updErr.message)
        return
      }
      setNotice('ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว!')
      setNewPassword('')
      if (onRecoveryDone) onRecoveryDone()
    } catch (err) {
      setError(err.message || 'ไม่สามารถเปลี่ยนรหัสผ่านได้')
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

        {notice && (
          <div className="pos-alert success">
            <CheckCircle2 size={18} />
            <span>{notice}</span>
          </div>
        )}

        {(error || (accessError && !needsInvite)) && (
          <div className="pos-alert error">
            <AlertCircle size={18} />
            <span>{error || accessError}</span>
          </div>
        )}

        {/* Case 1: Password recovery mode (arrived from reset email link) */}
        {passwordRecovery ? (
          <form onSubmit={handleUpdatePassword} className="pos-login-form">
            <p className="pos-login-hint">ตั้งรหัสผ่านใหม่สำหรับบัญชีของคุณ</p>
            <label className="pos-field">
              <span>รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</span>
              <div className="pos-input-icon">
                <Lock size={16} />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
            </label>
            <button type="submit" className="pos-btn pos-btn-primary pos-btn-lg" disabled={loading}>
              {loading ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่'}
            </button>
          </form>
        ) : session && needsInvite ? (
          /* Case 2: Signed in, but not yet registered in pos_staff */
          <form onSubmit={handleJoinWithCode} className="pos-login-form">
            <div className="pos-alert warn" style={{ marginBottom: 4 }}>
              <KeyRound size={18} />
              <span>
                เข้าสู่ระบบด้วย <strong>{session.user.email}</strong> แล้ว แต่ยังไม่ได้เปิดสิทธิ์ POS
                กรุณากรอก <strong>รหัสเชิญร้าน</strong> ด้านล่างครับ
              </span>
            </div>

            <label className="pos-field">
              <span>ชื่อผู้ใช้งาน (แสดงบนใบเสร็จ)</span>
              <div className="pos-input-icon">
                <User size={16} />
                <input
                  type="text"
                  placeholder="เช่น เจ้าของร้าน, แคชเชียร์"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  disabled={loading}
                />
              </div>
            </label>

            <label className="pos-field">
              <span>รหัสเชิญร้าน (Invite Code)</span>
              <div className="pos-input-icon">
                <KeyRound size={16} />
                <input
                  type="text"
                  required
                  placeholder="เช่น 18A-POS-2569"
                  value={inviteCode}
                  onChange={e => setInviteCode(e.target.value)}
                  disabled={loading}
                />
              </div>
            </label>

            <button type="submit" className="pos-btn pos-btn-primary pos-btn-lg" disabled={loading}>
              {loading ? 'กำลังยืนยัน...' : 'เปิดสิทธิ์เข้าใช้งาน POS'}
            </button>

            <button
              type="button"
              className="pos-btn pos-btn-secondary"
              onClick={onSignOut}
              disabled={loading}
            >
              <LogOut size={16} />
              <span>สลับบัญชี / ออกจากระบบ</span>
            </button>
          </form>
        ) : (
          /* Case 3: Standard Login / Signup / Forgot Password */
          <>
            <div className="pos-auth-tabs">
              <button
                type="button"
                className={`pos-auth-tab${mode === 'login' ? ' active' : ''}`}
                onClick={() => switchMode('login')}
              >
                เข้าสู่ระบบ
              </button>
              <button
                type="button"
                className={`pos-auth-tab${mode === 'signup' ? ' active' : ''}`}
                onClick={() => switchMode('signup')}
              >
                สมัครสมาชิกใหม่
              </button>
            </div>

            {mode === 'login' && (
              <form onSubmit={handleLogin} className="pos-login-form">
                <label className="pos-field">
                  <span>อีเมลเจ้าของร้าน / พนักงาน</span>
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

                <div className="pos-forgot-row">
                  <button
                    type="button"
                    className="pos-link-btn"
                    onClick={() => switchMode('forgot')}
                  >
                    ลืมรหัสผ่าน?
                  </button>
                </div>

                <button
                  type="submit"
                  className="pos-btn pos-btn-primary pos-btn-lg"
                  disabled={loading || !isSupabaseConfigured}
                >
                  {loading ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบ POS'}
                </button>
              </form>
            )}

            {mode === 'signup' && (
              <form onSubmit={handleSignup} className="pos-login-form">
                <label className="pos-field">
                  <span>ชื่อที่ใช้แสดง (บนใบเสร็จ)</span>
                  <div className="pos-input-icon">
                    <User size={16} />
                    <input
                      type="text"
                      required
                      placeholder="เช่น พี่แป้ง, เจ้าของร้าน"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      disabled={loading || !isSupabaseConfigured}
                    />
                  </div>
                </label>

                <label className="pos-field">
                  <span>อีเมล</span>
                  <div className="pos-input-icon">
                    <Mail size={16} />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      disabled={loading || !isSupabaseConfigured}
                    />
                  </div>
                </label>

                <label className="pos-field">
                  <span>ตั้งรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)</span>
                  <div className="pos-input-icon">
                    <Lock size={16} />
                    <input
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      disabled={loading || !isSupabaseConfigured}
                    />
                  </div>
                </label>

                <label className="pos-field">
                  <span>รหัสเชิญร้าน (Invite Code)</span>
                  <div className="pos-input-icon">
                    <KeyRound size={16} />
                    <input
                      type="text"
                      required
                      placeholder="รหัสเชิญจากเจ้าของร้าน"
                      value={inviteCode}
                      onChange={e => setInviteCode(e.target.value)}
                      disabled={loading || !isSupabaseConfigured}
                    />
                  </div>
                </label>

                <button
                  type="submit"
                  className="pos-btn pos-btn-primary pos-btn-lg"
                  disabled={loading || !isSupabaseConfigured}
                >
                  {loading ? 'กำลังสมัครสมาชิก...' : 'สมัครสมาชิก & เข้าใช้งาน POS'}
                </button>
              </form>
            )}

            {mode === 'forgot' && (
              <form onSubmit={handleForgot} className="pos-login-form">
                <p className="pos-login-hint">
                  กรอกอีเมลที่ใช้สมัคร ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปให้ทางอีเมลครับ
                </p>
                <label className="pos-field">
                  <span>อีเมลบัญชีของคุณ</span>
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

                <button
                  type="submit"
                  className="pos-btn pos-btn-primary pos-btn-lg"
                  disabled={loading || !isSupabaseConfigured}
                >
                  {loading ? 'กำลังส่งอีเมล...' : 'ส่งลิงก์รีเซ็ตรหัสผ่าน'}
                </button>

                <button
                  type="button"
                  className="pos-btn pos-btn-secondary"
                  onClick={() => switchMode('login')}
                >
                  กลับไปหน้าเข้าสู่ระบบ
                </button>
              </form>
            )}
          </>
        )}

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
