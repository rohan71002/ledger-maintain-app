import React, { useState, useEffect } from 'react'
import { X, Keyboard } from 'lucide-react'

const shortcuts = [
  { keys: ['Ctrl', '1'], desc: 'Go to Dashboard' },
  { keys: ['Ctrl', '2'], desc: 'Go to Master' },
  { keys: ['Ctrl', '3'], desc: 'Go to Entry Form' },
  { keys: ['Ctrl', '4'], desc: 'Go to Ledger View' },
  { keys: ['Ctrl', 'N'], desc: 'New Entry (Entry Form)' },
  { keys: ['Ctrl', 'S'], desc: 'Save / Record Entry' },
  { keys: ['Ctrl', 'F'], desc: 'Focus Search / Filter' },
  { keys: ['Escape'], desc: 'Close modal / Clear search' },
  { keys: ['?'], desc: 'Toggle this help panel' },
]

export default function ShortcutHelp() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement?.tagName
      const isTyping = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA'
      if (e.key === '?' && !isTyping) setOpen(v => !v)
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <>
      {/* Floating trigger */}
      <button
        onClick={() => setOpen(v => !v)}
        title="Keyboard Shortcuts (?)"
        style={{
          position: 'fixed', bottom: 24, left: 260, zIndex: 500,
          background: 'var(--surface2)', border: '1px solid var(--border)',
          borderRadius: '50%', width: 36, height: 36,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--text3)', cursor: 'pointer', transition: 'all 0.18s',
          boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.color = 'var(--gold2)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text3)' }}
      >
        <Keyboard size={15} />
      </button>

      {/* Panel */}
      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 599 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'fixed', bottom: 68, left: 260, zIndex: 600,
            background: 'var(--bg2)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '16px 18px',
            boxShadow: 'var(--shadow-lg)', minWidth: 280,
            animation: 'fadeIn 0.18s ease',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-serif)', fontSize: 15, fontWeight: 700, color: 'var(--gold2)' }}>
                <Keyboard size={15} /> Keyboard Shortcuts
              </div>
              <button onClick={() => setOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text3)', cursor: 'pointer', display: 'flex', padding: 2 }}>
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {shortcuts.map((s, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--text2)' }}>{s.desc}</span>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    {s.keys.map((k, ki) => (
                      <React.Fragment key={ki}>
                        <kbd style={{
                          background: 'var(--surface2)', border: '1px solid var(--border2)',
                          borderRadius: 4, padding: '2px 6px', fontSize: 11,
                          fontFamily: 'var(--font-mono)', color: 'var(--gold2)',
                          boxShadow: '0 1px 0 var(--border2)',
                        }}>{k}</kbd>
                        {ki < s.keys.length - 1 && <span style={{ color: 'var(--text3)', fontSize: 11, alignSelf: 'center' }}>+</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--font-mono)' }}>
              Press <kbd style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 3, padding: '1px 5px', fontSize: 10, color: 'var(--text2)' }}>?</kbd> to toggle this panel
            </div>
          </div>
        </>
      )}
    </>
  )
}
