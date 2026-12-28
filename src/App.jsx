import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import StorefrontPage from './pages/StorefrontPage.jsx'

const PosApp = lazy(() => import('./pos/PosApp.jsx'))

function PosFallback() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Prompt', sans-serif",
      fontWeight: 700,
      color: '#16301f',
    }}>
      กำลังโหลดระบบ POS...
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StorefrontPage />} />
        <Route
          path="/pos/*"
          element={
            <Suspense fallback={<PosFallback />}>
              <PosApp />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
