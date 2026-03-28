import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'

const DataContext = createContext(null)

const DEFAULT_DATA = { items: [], ledgers: [], entries: [] }

export function DataProvider({ children }) {
  const [data, setData] = useState(DEFAULT_DATA)
  const [loading, setLoading] = useState(true)
  const [toasts, setToasts] = useState([])
  const saveTimer = useRef(null)

  useEffect(() => {
    fetch('/api/data')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => { setLoading(false); showToast('Could not reach server — is it running?', 'error') })
  }, [])

  const saveToServer = useCallback((newData) => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newData),
      }).catch(() => showToast('Auto-save failed', 'error'))
    }, 400)
  }, [])

  const updateData = useCallback((updater) => {
    setData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveToServer(next)
      return next
    })
  }, [saveToServer])

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now()
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000)
  }, [])

  // ITEMS
  const addItem = useCallback((item) => {
    const newItem = { ...item, id: Date.now().toString(), createdAt: new Date().toISOString() }
    updateData(d => ({ ...d, items: [...d.items, newItem] }))
    showToast(`Item "${item.name}" added`)
    return newItem
  }, [updateData, showToast])

  const deleteItem = useCallback((id) => {
    updateData(d => ({ ...d, items: d.items.filter(x => x.id !== id) }))
    showToast('Item deleted', 'info')
  }, [updateData, showToast])

  // LEDGERS
  const addLedger = useCallback((ledger) => {
    const newLedger = { ...ledger, id: Date.now().toString(), createdAt: new Date().toISOString() }
    updateData(d => ({ ...d, ledgers: [...d.ledgers, newLedger] }))
    showToast(`Ledger "${ledger.name}" added`)
    return newLedger
  }, [updateData, showToast])

  const deleteLedger = useCallback((id) => {
    updateData(d => ({
      ...d,
      ledgers: d.ledgers.filter(x => x.id !== id),
      entries: d.entries.filter(e => e.ledgerId !== id)
    }))
    showToast('Ledger deleted', 'info')
  }, [updateData, showToast])

  // ENTRIES
  const addEntry = useCallback((entry) => {
    const newEntry = { ...entry, id: Date.now().toString(), createdAt: new Date().toISOString() }
    updateData(d => ({ ...d, entries: [...d.entries, newEntry] }))
    showToast('Entry recorded successfully')
    return newEntry
  }, [updateData, showToast])

  const editEntry = useCallback((id, updatedFields) => {
    updateData(d => ({
      ...d,
      entries: d.entries.map(e => e.id === id ? { ...e, ...updatedFields, updatedAt: new Date().toISOString() } : e)
    }))
    showToast('Entry updated successfully')
  }, [updateData, showToast])

  const deleteEntry = useCallback((id) => {
    updateData(d => ({ ...d, entries: d.entries.filter(x => x.id !== id) }))
    showToast('Entry deleted', 'info')
  }, [updateData, showToast])

  // EXPORT / IMPORT
  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ledgerpro_backup_${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Data exported successfully')
  }, [data, showToast])

  const importData = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result)
        if (imported.items && imported.ledgers && imported.entries) {
          updateData(imported)
          showToast('Data imported successfully')
        } else {
          showToast('Invalid backup file', 'error')
        }
      } catch { showToast('Failed to parse file', 'error') }
    }
    reader.readAsText(file)
  }, [updateData, showToast])

  // LEDGER CALCULATIONS
  const getLedgerBalance = useCallback((ledgerId) => {
    const ledger = data.ledgers.find(l => l.id === ledgerId)
    const isCashLedger = ledger && (ledger.type === 'cash' || ledger.type === 'bank')
    let totalDebit = 0, totalCredit = 0

    if (isCashLedger) {
      data.entries.forEach(e => {
        if (e.cashLedgerId === ledgerId) {
          if (e.type === 'cash_receive') totalDebit += e.value || 0
          if (e.type === 'cash_send')    totalCredit += e.value || 0
        }
      })
    } else {
      data.entries.filter(e => e.ledgerId === ledgerId).forEach(e => {
        if (e.type === 'item_send' || e.type === 'cash_send') totalDebit += e.value || 0
        else if (e.type === 'cash_receive') totalCredit += e.value || 0
      })
    }

    return { totalDebit, totalCredit, balance: totalDebit - totalCredit, isCashLedger }
  }, [data.entries, data.ledgers])

  if (loading) {
    return (
      <div style={{
        height: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg)', color: 'var(--text2)',
        fontFamily: 'var(--font-mono)', gap: 16,
      }}>
        <div style={{ fontSize: 28, color: 'var(--gold2)' }}>⚖</div>
        <div style={{ fontSize: 13, letterSpacing: 1 }}>Loading LedgerPro...</div>
      </div>
    )
  }

  return (
    <DataContext.Provider value={{
      data, toasts, showToast,
      addItem, deleteItem,
      addLedger, deleteLedger,
      addEntry, editEntry, deleteEntry,
      exportData, importData,
      getLedgerBalance,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => useContext(DataContext)
