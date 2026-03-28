import React, { useState, useRef, useEffect, useCallback } from 'react'
import { DataProvider, useData } from './context/DataContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import Dashboard from './pages/Dashboard'
import MasterPage from './pages/MasterPage'
import EntryForm from './pages/EntryForm'
import LedgerView from './pages/LedgerView'
import Toasts from './components/Toasts'
import ShortcutHelp from './components/ShortcutHelp'
import {
  LayoutDashboard, Settings2, FilePlus2, BookOpen,
  Download, Upload, Palette, Check
} from 'lucide-react'

function ThemeSwitcher() {
  const { themeKey, setThemeKey, themes } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <div style={{ position: 'relative' }}>
      <button className="data-btn" onClick={() => setOpen(v => !v)} style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Palette size={13} /> Theme
        </span>
        <span style={{ fontSize: 14 }}>{themes[themeKey]?.icon}</span>
      </button>
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', bottom: 'calc(100% + 6px)', left: 0, right: 0,
            background: 'var(--bg2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', padding: 6, zIndex: 100, boxShadow: 'var(--shadow-lg)',
          }}>
            {Object.entries(themes).map(([key, theme]) => (
              <button key={key} onClick={() => { setThemeKey(key); setOpen(false) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                  width: '100%', background: 'none',
                  color: themeKey === key ? 'var(--gold2)' : 'var(--text2)',
                  fontSize: 13, fontWeight: themeKey === key ? 600 : 400,
                  borderRadius: 6, transition: 'all 0.15s', border: 'none', cursor: 'pointer', textAlign: 'left',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <span style={{ fontSize: 16 }}>{theme.icon}</span>
                <span style={{ flex: 1 }}>{theme.label}</span>
                {themeKey === key && <Check size={13} style={{ color: 'var(--gold2)' }} />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// Global keyboard shortcut event — dispatched by App, consumed by pages
export const ShortcutBus = {
  _listeners: {},
  on(event, fn) { this._listeners[event] = fn },
  off(event) { delete this._listeners[event] },
  emit(event) { this._listeners[event]?.() },
}

function AppInner() {
  const [page, setPage] = useState('dashboard')
  const { exportData, importData } = useData()
  const importRef = useRef()

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { id: 'master',    label: 'Master',    icon: <Settings2 size={16} /> },
    { id: 'entry',     label: 'Entry Form',icon: <FilePlus2 size={16} /> },
    { id: 'ledger',    label: 'Ledger View',icon: <BookOpen size={16} /> },
  ]

  // ── GLOBAL KEYBOARD SHORTCUTS ──────────────────────────────────────────────
  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement?.tagName
      const isTyping = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA'
      const ctrl = e.ctrlKey || e.metaKey

      // Navigation: Ctrl+1-4
      if (ctrl && e.key === '1') { e.preventDefault(); setPage('dashboard') }
      if (ctrl && e.key === '2') { e.preventDefault(); setPage('master') }
      if (ctrl && e.key === '3') { e.preventDefault(); setPage('entry') }
      if (ctrl && e.key === '4') { e.preventDefault(); setPage('ledger') }

      // Ctrl+N → go to Entry Form and focus it
      if (ctrl && e.key === 'n') {
        e.preventDefault()
        setPage('entry')
        setTimeout(() => ShortcutBus.emit('entry:focus'), 80)
      }

      // Ctrl+S → save / record entry
      if (ctrl && e.key === 's') {
        e.preventDefault()
        ShortcutBus.emit('entry:save')
      }

      // Ctrl+F → focus search bar
      if (ctrl && e.key === 'f') {
        e.preventDefault()
        ShortcutBus.emit('entry:focus_search')
      }

      // Escape → close modal / clear (delegated to pages)
      if (e.key === 'Escape') {
        ShortcutBus.emit('entry:escape')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    master:    <MasterPage />,
    entry:     <EntryForm />,
    ledger:    <LedgerView />,
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1>LedgerPro</h1>
          <p>Personal Accounts</p>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map((item, i) => (
            <button
              key={item.id}
              className={`nav-btn ${page === item.id ? 'active' : ''}`}
              onClick={() => setPage(item.id)}
              title={`Ctrl+${i + 1}`}
            >
              {item.icon}
              <span style={{ flex: 1 }}>{item.label}</span>
              <span style={{
                fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text3)',
                background: 'var(--surface2)', borderRadius: 3, padding: '1px 5px',
                border: '1px solid var(--border)', letterSpacing: 0,
              }}>^{i + 1}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', letterSpacing: 0.8, textTransform: 'uppercase', color: 'var(--text3)', paddingBottom: 6 }}>
            Appearance
          </div>
          <ThemeSwitcher />

          <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', letterSpacing: 0.8, textTransform: 'uppercase', color: 'var(--text3)', padding: '12px 0 6px' }}>
            Data
          </div>
          <button className="data-btn" onClick={exportData}><Download size={13} /> Export Backup</button>
          <button className="data-btn" onClick={() => importRef.current.click()}><Upload size={13} /> Import Backup</button>
          <input ref={importRef} type="file" accept=".json" style={{ display: 'none' }}
            onChange={e => { if (e.target.files[0]) { importData(e.target.files[0]); e.target.value = '' } }} />
          <div style={{ fontSize: 10, color: 'var(--text3)', textAlign: 'center', marginTop: 6, fontFamily: 'var(--font-mono)' }}>
            Data stored in data.json
          </div>
        </div>
      </aside>

      <main className="main-content">
        {pages[page]}
      </main>

      <Toasts />
      <ShortcutHelp />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <AppInner />
      </DataProvider>
    </ThemeProvider>
  )
}
