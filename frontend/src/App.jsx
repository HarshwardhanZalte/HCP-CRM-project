// App.jsx — Main app shell: sidebar + routing

import { NavLink, Routes, Route, Navigate } from 'react-router-dom'
import { Activity, Plus, Stethoscope, LayoutGrid } from 'lucide-react'
import { Toaster } from 'react-hot-toast'

import InteractionPage     from './pages/InteractionPage'
import InteractionListPage from './pages/InteractionListPage'
import HCPListPage         from './pages/HCPListPage'

const navItems = [
  { to: '/interactions', icon: Activity,    label: 'Interactions' },
  { to: '/log',          icon: Plus,        label: 'Log Interaction' },
  { to: '/hcps',         icon: Stethoscope, label: 'HCPs' },
]

export default function App() {
  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f1f5f9', overflow: 'hidden' }}>

      {/* ── Sidebar ───────────────────────────── */}
      <aside style={{
        width: 220,
        flexShrink: 0,
        background: '#0f172a',
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid #1e293b',
      }}>

        {/* Logo */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid #1e293b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: '#ffffff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <Stethoscope size={18} color="#0f172a" />
            </div>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#ffffff', lineHeight: 1.2 }}>HCP CRM</p>
              <p style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>AI-First</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 9,
                fontSize: 13,
                fontWeight: 500,
                textDecoration: 'none',
                color:      isActive ? '#ffffff' : '#94a3b8',
                background: isActive ? '#1e293b' : 'transparent',
                transition: 'all 0.15s ease',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={15} color={isActive ? '#ffffff' : '#94a3b8'} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ padding: '12px 16px 20px', borderTop: '1px solid #1e293b' }}>
          <p style={{ fontSize: 11, color: '#475569' }}>Build By Harsh</p>
        </div>
      </aside>

      {/* ── Main Content ────────────────────────── */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ padding: 28, minHeight: '100%' }}>
          <Routes>
            <Route path="/"             element={<Navigate to="/interactions" replace />} />
            <Route path="/interactions" element={<InteractionListPage />} />
            <Route path="/log"          element={<InteractionPage />} />
            <Route path="/hcps"         element={<HCPListPage />} />
          </Routes>
        </div>
      </main>

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#f8fafc',
            borderRadius: 10,
            fontSize: 13,
            fontFamily: 'Inter, sans-serif',
            padding: '10px 16px',
          },
          success: { iconTheme: { primary: '#22c55e', secondary: '#0f172a' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#0f172a' } },
        }}
      />
    </div>
  )
}
