import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useData } from '../context/DataContext'
import { ShortcutBus } from '../App'
import { Plus, ArrowUpRight, ArrowDownLeft, Package, Trash2, Send, X, Pencil, Check, Search, Filter, CalendarRange } from 'lucide-react'

const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const emptyItemRow = () => ({ _id: Date.now() + Math.random(), itemId: '', qty: '', rate: '' })

// ── EDIT MODAL ────────────────────────────────────────────────────────────────
function EditEntryModal({ entry, data, onSave, onClose }) {
  const [date, setDate] = useState(entry.date)
  const [narration, setNarration] = useState(entry.narration || '')
  const [ledgerId, setLedgerId] = useState(entry.ledgerId)
  const [cashLedgerId, setCashLedgerId] = useState(entry.cashLedgerId || '')
  const [cashAmount, setCashAmount] = useState(entry.type !== 'item_send' ? String(entry.value) : '')
  const initRows = entry.items
    ? entry.items.map(i => ({ _id: Math.random(), itemId: i.itemId, qty: String(i.qty), rate: String(i.rate) }))
    : entry.itemId ? [{ _id: Math.random(), itemId: entry.itemId, qty: String(entry.qty), rate: String(entry.rate) }]
    : [emptyItemRow()]
  const [itemRows, setItemRows] = useState(initRows)
  const cashLedgers = data.ledgers.filter(l => l.type === 'cash' || l.type === 'bank')
  const rowValue = (r) => parseFloat(r.qty || 0) * parseFloat(r.rate || 0)
  const grandTotal = itemRows.reduce((s, r) => s + rowValue(r), 0)
  const updateRow = (idx, field, val) => setItemRows(rows => rows.map((r, i) => i === idx ? { ...r, [field]: val } : r))
  const addRow = () => setItemRows(rows => [...rows, emptyItemRow()])
  const removeRow = (idx) => { if (itemRows.length > 1) setItemRows(rows => rows.filter((_, i) => i !== idx)) }

  useEffect(() => {
    const unsub = () => ShortcutBus.on('entry:escape', onClose)
    ShortcutBus.on('entry:escape', onClose)
    ShortcutBus.on('entry:save', handleSave)
    return () => { ShortcutBus.off('entry:escape'); ShortcutBus.off('entry:save') }
  }, [])

  const handleSave = useCallback(() => {
    if (entry.type === 'item_send') {
      const validRows = itemRows.filter(r => r.itemId && r.qty && r.rate)
      if (!validRows.length) return
      onSave({
        date, narration, ledgerId,
        items: validRows.map(r => ({ itemId: r.itemId, qty: parseFloat(r.qty), rate: parseFloat(r.rate), value: rowValue(r) })),
        value: validRows.reduce((s, r) => s + rowValue(r), 0),
      })
    } else {
      if (!cashAmount) return
      onSave({ date, narration, ledgerId, cashLedgerId: cashLedgerId || null, value: parseFloat(cashAmount) })
    }
  }, [entry, date, narration, ledgerId, cashLedgerId, cashAmount, itemRows])

  const inp = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:6, padding:'8px 12px', color:'var(--text)', fontSize:13.5, width:'100%' }
  const sel = { ...inp, appearance:'none', paddingRight:28, backgroundImage:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23606880' stroke-width='2'%3E%3Cpolyline points='6,9 12,15 18,9'/%3E%3C/svg%3E\")", backgroundRepeat:'no-repeat', backgroundPosition:'right 10px center' }

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:24 }} onClick={onClose}>
      <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:28, width:'100%', maxWidth:720, maxHeight:'90vh', overflowY:'auto', boxShadow:'var(--shadow-lg)', animation:'fadeIn 0.2s ease' }} onClick={e => e.stopPropagation()}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
          <div style={{ fontFamily:'var(--font-serif)', fontSize:20, fontWeight:700, color:'var(--gold2)' }}>Edit Entry</div>
          <button onClick={onClose} style={{ background:'none', color:'var(--text3)', padding:4, borderRadius:6, display:'flex', border:'none', cursor:'pointer' }}><X size={20}/></button>
        </div>
        <div style={{ marginBottom:20 }}><EntryTypeBadge type={entry.type}/></div>
        <div className="form-grid form-grid-2" style={{ marginBottom:16 }}>
          <div className="form-group">
            <label>Ledger</label>
            <select value={ledgerId} onChange={e => setLedgerId(e.target.value)} style={sel}>
              {data.ledgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Date</label><input type="date" value={date} onChange={e => setDate(e.target.value)} style={inp}/></div>
        </div>
        {entry.type === 'item_send' && (
          <div style={{ marginBottom:16 }}>
            <div style={{ display:'grid', gridTemplateColumns:'2fr 110px 110px 120px 32px', gap:8, padding:'6px 10px', background:'var(--surface)', border:'1px solid var(--border)', borderBottom:'none', borderRadius:'6px 6px 0 0' }}>
              {[['Item','left'],['Qty','right'],['Rate','right'],['Value','right'],['','right']].map(([h,a],i)=>(
                <div key={i} style={{ fontSize:10, fontFamily:'var(--font-mono)', letterSpacing:0.8, textTransform:'uppercase', color:'var(--text3)', textAlign:a }}>{h}</div>
              ))}
            </div>
            <div style={{ border:'1px solid var(--border)', borderRadius:'0 0 6px 6px', overflow:'hidden' }}>
              {itemRows.map((row, idx) => (
                <div key={row._id} style={{ display:'grid', gridTemplateColumns:'2fr 110px 110px 120px 32px', gap:8, padding:'6px 10px', alignItems:'center', borderBottom: idx < itemRows.length-1 ? '1px solid var(--border)' : 'none', background: idx%2===0 ? 'var(--bg2)' : 'var(--surface)' }}>
                  <select value={row.itemId} onChange={e => updateRow(idx,'itemId',e.target.value)} style={{...sel,fontSize:13}}>
                    <option value="">— Item —</option>
                    {data.items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                  </select>
                  <input type="number" min="0" value={row.qty} onChange={e => updateRow(idx,'qty',e.target.value)} placeholder="0" style={{...inp,textAlign:'right',fontSize:13}}/>
                  <input type="number" min="0" value={row.rate} onChange={e => updateRow(idx,'rate',e.target.value)} placeholder="0.00" style={{...inp,textAlign:'right',fontSize:13}}/>
                  <div style={{ fontFamily:'var(--font-mono)', fontSize:13, fontWeight:600, color: rowValue(row)>0 ? 'var(--gold2)' : 'var(--text3)', textAlign:'right' }}>{rowValue(row) > 0 ? `₹${fmt(rowValue(row))}` : '—'}</div>
                  <button onClick={() => removeRow(idx)} disabled={itemRows.length===1} style={{ background:'none', border:'none', color:'var(--red)', opacity: itemRows.length===1 ? 0.2 : 0.7, cursor: itemRows.length===1 ? 'not-allowed' : 'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}><X size={14}/></button>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8 }}>
              <button className="btn-secondary" onClick={addRow} style={{ padding:'6px 12px', fontSize:12 }}><Plus size={13}/> Add Row</button>
              <div style={{ fontFamily:'var(--font-mono)', fontWeight:700, fontSize:16, color:'var(--gold2)' }}>Total: ₹{fmt(grandTotal)}</div>
            </div>
          </div>
        )}
        {entry.type !== 'item_send' && (
          <div className="form-grid form-grid-2" style={{ marginBottom:16 }}>
            <div className="form-group">
              <label>Cash / Bank Account</label>
              <select value={cashLedgerId} onChange={e => setCashLedgerId(e.target.value)} style={sel}>
                <option value="">— Select —</option>
                {cashLedgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Amount (₹)</label><input type="number" min="0" value={cashAmount} onChange={e => setCashAmount(e.target.value)} style={{...inp,textAlign:'right'}}/></div>
          </div>
        )}
        <div className="form-group" style={{ marginBottom:24 }}>
          <label>Narration / Remarks</label>
          <input value={narration} onChange={e => setNarration(e.target.value)} placeholder="Optional note…" style={inp}/>
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button className="btn-primary" onClick={handleSave}><Check size={15}/> Save Changes <span style={{ fontSize:10, opacity:0.7, marginLeft:4 }}>Ctrl+S</span></button>
          <button className="btn-secondary" onClick={onClose}>Cancel <span style={{ fontSize:10, opacity:0.7, marginLeft:4 }}>Esc</span></button>
        </div>
      </div>
    </div>
  )
}

// ── MAIN ENTRY FORM ───────────────────────────────────────────────────────────
export default function EntryForm() {
  const { data, addEntry, editEntry, deleteEntry } = useData()
  const [entryType, setEntryType] = useState('item_send')
  const [ledgerId, setLedgerId] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0,10))
  const [narration, setNarration] = useState('')
  const [itemRows, setItemRows] = useState([emptyItemRow()])
  const [cashAmount, setCashAmount] = useState('')
  const [cashLedgerId, setCashLedgerId] = useState('')
  const [editingEntry, setEditingEntry] = useState(null)

  // ── SEARCH / FILTER STATE ──
  const [searchText, setSearchText] = useState('')
  const [filterLedger, setFilterLedger] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const searchRef = useRef(null)
  const ledgerSelectRef = useRef(null)
  const firstInputRef = useRef(null)
  const saveRef = useRef(null)

  const cashLedgers = data.ledgers.filter(l => l.type === 'cash' || l.type === 'bank')
  const getItemUnit = (id) => data.items.find(i => i.id === id)?.unit || ''
  const getItemName = (id) => data.items.find(i => i.id === id)?.name || '—'
  const getLedgerName = (id) => data.ledgers.find(l => l.id === id)?.name || '—'

  const updateRow = (idx, field, val) => setItemRows(rows => rows.map((r, i) => i === idx ? { ...r, [field]: val } : r))
  const addRow = () => setItemRows(rows => [...rows, emptyItemRow()])
  const removeRow = (idx) => { if (itemRows.length > 1) setItemRows(rows => rows.filter((_, i) => i !== idx)) }
  const rowValue = (row) => parseFloat(row.qty || 0) * parseFloat(row.rate || 0)
  const grandTotal = itemRows.reduce((sum, r) => sum + rowValue(r), 0)

  const handleSubmit = useCallback(() => {
    if (!ledgerId) return
    if (entryType === 'item_send') {
      const validRows = itemRows.filter(r => r.itemId && r.qty && r.rate)
      if (!validRows.length) return
      addEntry({ type:'item_send', ledgerId, date, narration,
        items: validRows.map(r => ({ itemId:r.itemId, qty:parseFloat(r.qty), rate:parseFloat(r.rate), value:rowValue(r) })),
        value: validRows.reduce((s,r) => s+rowValue(r), 0),
      })
      setItemRows([emptyItemRow()]); setNarration('')
    } else {
      if (!cashAmount) return
      addEntry({ type:entryType, ledgerId, date, narration, cashLedgerId: cashLedgerId||null, value:parseFloat(cashAmount) })
      setCashAmount(''); setNarration('')
    }
  }, [ledgerId, entryType, itemRows, date, narration, cashAmount, cashLedgerId])

  const handleClear = () => { setItemRows([emptyItemRow()]); setCashAmount(''); setNarration(''); setCashLedgerId('') }
  const clearFilters = () => { setSearchText(''); setFilterLedger(''); setFilterType(''); setFilterDateFrom(''); setFilterDateTo('') }

  // ── KEYBOARD SHORTCUT WIRING ──
  useEffect(() => {
    ShortcutBus.on('entry:save', handleSubmit)
    ShortcutBus.on('entry:focus', () => { ledgerSelectRef.current?.focus() })
    ShortcutBus.on('entry:focus_search', () => { setFiltersOpen(true); setTimeout(() => searchRef.current?.focus(), 80) })
    ShortcutBus.on('entry:escape', () => {
      if (editingEntry) { setEditingEntry(null); return }
      if (searchText || filterLedger || filterType || filterDateFrom || filterDateTo) { clearFilters(); return }
    })
    return () => {
      ShortcutBus.off('entry:save')
      ShortcutBus.off('entry:focus')
      ShortcutBus.off('entry:focus_search')
      ShortcutBus.off('entry:escape')
    }
  }, [handleSubmit, editingEntry, searchText, filterLedger, filterType, filterDateFrom, filterDateTo])

  // ── FILTER LOGIC ──
  const allEntries = [...data.entries].reverse()
  const filteredEntries = allEntries.filter(e => {
    if (filterType && e.type !== filterType) return false
    if (filterLedger && e.ledgerId !== filterLedger && e.cashLedgerId !== filterLedger) return false
    if (filterDateFrom && e.date < filterDateFrom) return false
    if (filterDateTo && e.date > filterDateTo) return false
    if (searchText) {
      const q = searchText.toLowerCase()
      const ledgerName = getLedgerName(e.ledgerId).toLowerCase()
      const narr = (e.narration || '').toLowerCase()
      const itemNames = e.items
        ? e.items.map(i => getItemName(i.itemId).toLowerCase()).join(' ')
        : getItemName(e.itemId || '').toLowerCase()
      if (!ledgerName.includes(q) && !narr.includes(q) && !itemNames.includes(q)) return false
    }
    return true
  })

  const hasFilters = searchText || filterLedger || filterType || filterDateFrom || filterDateTo
  const totalFiltered = filteredEntries.reduce((s, e) => s + (e.value || 0), 0)

  const selectStyle = {
    background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8,
    padding:'7px 28px 7px 10px', color:'var(--text)', fontSize:13.5, width:'100%', appearance:'none',
    backgroundImage:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23606880' stroke-width='2'%3E%3Cpolyline points='6,9 12,15 18,9'/%3E%3C/svg%3E\")",
    backgroundRepeat:'no-repeat', backgroundPosition:'right 8px center',
  }

  return (
    <div className="animate-in">
      {editingEntry && (
        <EditEntryModal entry={editingEntry} data={data}
          onSave={(fields) => { editEntry(editingEntry.id, fields); setEditingEntry(null) }}
          onClose={() => setEditingEntry(null)}
        />
      )}

      <div className="page-header">
        <h2>Entry Form</h2>
        <p>Record item dispatches and cash transactions</p>
      </div>

      <div className="page-body">
        {/* ── ENTRY FORM CARD ── */}
        <div className="card">
          <div className="card-title" style={{ marginBottom:20 }}>Entry Type</div>
          <div style={{ display:'flex', gap:12, marginBottom:24 }}>
            <EntryTypeBtn active={entryType==='item_send'} onClick={() => setEntryType('item_send')} icon={<Package size={18}/>} label="Send Items" desc="Dispatch goods to a ledger (Dr)" color="var(--gold)"/>
            <EntryTypeBtn active={entryType==='cash_send'} onClick={() => setEntryType('cash_send')} icon={<ArrowUpRight size={18}/>} label="Send Cash" desc="Pay cash to a ledger (Dr)" color="var(--red)"/>
            <EntryTypeBtn active={entryType==='cash_receive'} onClick={() => setEntryType('cash_receive')} icon={<ArrowDownLeft size={18}/>} label="Receive Cash" desc="Receive payment from ledger (Cr)" color="var(--green)"/>
          </div>

          <div className="form-grid form-grid-2" style={{ marginBottom:20 }}>
            <div className="form-group">
              <label>Ledger *</label>
              <select ref={ledgerSelectRef} value={ledgerId} onChange={e => setLedgerId(e.target.value)}>
                <option value="">— Select Ledger —</option>
                {data.ledgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Date</label><input type="date" value={date} onChange={e => setDate(e.target.value)}/></div>
          </div>

          {/* Item rows */}
          {entryType === 'item_send' && (
            <div style={{ marginBottom:20 }}>
              <div style={{ display:'grid', gridTemplateColumns:'2fr 120px 120px 130px 36px', gap:8, padding:'7px 12px', background:'var(--surface)', border:'1px solid var(--border)', borderBottom:'none', borderRadius:'var(--radius-sm) var(--radius-sm) 0 0' }}>
                {[['Item','left'],['Qty','right'],['Rate (₹)','right'],['Value (₹)','right'],['','right']].map(([h,align],i) => (
                  <div key={i} style={{ fontSize:10, fontFamily:'var(--font-mono)', letterSpacing:0.8, textTransform:'uppercase', color:'var(--text3)', textAlign:align }}>{h}</div>
                ))}
              </div>
              <div style={{ border:'1px solid var(--border)', borderRadius:'0 0 var(--radius-sm) var(--radius-sm)', overflow:'hidden' }}>
                {itemRows.map((row, idx) => (
                  <div key={row._id} style={{ display:'grid', gridTemplateColumns:'2fr 120px 120px 130px 36px', gap:8, padding:'7px 12px', alignItems:'center', borderBottom: idx < itemRows.length-1 ? '1px solid var(--border)' : 'none', background: idx%2===0 ? 'var(--bg2)' : 'var(--surface)' }}>
                    <select value={row.itemId} onChange={e => updateRow(idx,'itemId',e.target.value)} style={selectStyle}>
                      <option value="">— Select Item —</option>
                      {data.items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                    <div style={{ position:'relative' }}>
                      <input type="number" min="0" value={row.qty} onChange={e => updateRow(idx,'qty',e.target.value)} placeholder="0"
                        style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:6, padding:'7px 10px', color:'var(--text)', fontSize:13.5, width:'100%', textAlign:'right' }}/>
                      {row.itemId && <span style={{ position:'absolute', right:-28, top:'50%', transform:'translateY(-50%)', fontSize:10, color:'var(--text3)', fontFamily:'var(--font-mono)', whiteSpace:'nowrap' }}>{getItemUnit(row.itemId)}</span>}
                    </div>
                    <input type="number" min="0" value={row.rate} onChange={e => updateRow(idx,'rate',e.target.value)} placeholder="0.00"
                      style={{ background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:6, padding:'7px 10px', color:'var(--text)', fontSize:13.5, width:'100%', textAlign:'right' }}/>
                    <div style={{ fontFamily:'var(--font-mono)', fontSize:13.5, fontWeight:600, color: rowValue(row)>0 ? 'var(--gold2)' : 'var(--text3)', textAlign:'right', paddingRight:4 }}>
                      {rowValue(row) > 0 ? `₹${fmt(rowValue(row))}` : '—'}
                    </div>
                    <button onClick={() => removeRow(idx)} disabled={itemRows.length===1}
                      style={{ background:'none', border:'none', cursor: itemRows.length===1 ? 'not-allowed' : 'pointer', color:'var(--red)', opacity: itemRows.length===1 ? 0.2 : 0.7, display:'flex', alignItems:'center', justifyContent:'center', transition:'opacity 0.15s', padding:4, borderRadius:4 }}>
                      <X size={15}/>
                    </button>
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:10 }}>
                <button className="btn-secondary" onClick={addRow} style={{ padding:'7px 14px', fontSize:13 }}><Plus size={14}/> Add Item Row</button>
                <div style={{ display:'flex', alignItems:'center', gap:14, background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'9px 18px' }}>
                  <span style={{ fontSize:11, fontFamily:'var(--font-mono)', letterSpacing:0.8, textTransform:'uppercase', color:'var(--text3)' }}>
                    {itemRows.filter(r=>r.itemId&&r.qty&&r.rate).length} line(s) · Grand Total
                  </span>
                  <span style={{ fontFamily:'var(--font-mono)', fontWeight:700, fontSize:18, color:'var(--gold2)' }}>₹{fmt(grandTotal)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Cash fields */}
          {(entryType === 'cash_send' || entryType === 'cash_receive') && (
            <div className="form-grid form-grid-3" style={{ marginBottom:16 }}>
              <div className="form-group">
                <label>Cash / Bank Account *</label>
                <select value={cashLedgerId} onChange={e => setCashLedgerId(e.target.value)}>
                  <option value="">— Select Cash / Bank Ledger —</option>
                  {cashLedgers.length === 0
                    ? <option disabled value="">(No cash/bank ledger — add in Master)</option>
                    : cashLedgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
                {cashLedgers.length === 0 && <div style={{ fontSize:11, color:'var(--red)', marginTop:4 }}>⚠ Add a Cash or Bank type ledger in Master first</div>}
              </div>
              <div className="form-group">
                <label>Amount (₹) *</label>
                <input type="number" min="0" value={cashAmount} onChange={e => setCashAmount(e.target.value)} placeholder="0.00"/>
              </div>
              <div className="form-group">
                <label>Amount Preview</label>
                <div className="form-value-display">₹ {fmt(cashAmount)}</div>
              </div>
            </div>
          )}

          <div className="form-grid form-grid-2" style={{ marginBottom:20, marginTop: entryType==='item_send' ? 16 : 0 }}>
            <div className="form-group">
              <label>Narration / Remarks</label>
              <input value={narration} onChange={e => setNarration(e.target.value)} placeholder="Optional note…"/>
            </div>
          </div>

          <div style={{ display:'flex', gap:12 }}>
            <button className="btn-primary" onClick={handleSubmit}>
              <Send size={15}/> Record Entry
              <span style={{ fontSize:10, opacity:0.65, marginLeft:6, background:'rgba(0,0,0,0.2)', borderRadius:3, padding:'1px 5px' }}>Ctrl+S</span>
            </button>
            <button className="btn-secondary" onClick={handleClear}>Clear</button>
          </div>
        </div>

        {/* ── SEARCH & FILTER BAR ── */}
        <div className="card" style={{ marginBottom:0 }}>
          <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
            {/* Text search */}
            <div style={{ flex:1, minWidth:200, position:'relative' }}>
              <Search size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--text3)', pointerEvents:'none' }}/>
              <input
                ref={searchRef}
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                placeholder="Search ledger, item, narration…  (Ctrl+F)"
                style={{ width:'100%', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'8px 10px 8px 32px', color:'var(--text)', fontSize:13.5 }}
              />
              {searchText && (
                <button onClick={() => setSearchText('')} style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'var(--text3)', cursor:'pointer', display:'flex' }}>
                  <X size={13}/>
                </button>
              )}
            </div>

            {/* Toggle advanced filters */}
            <button
              onClick={() => setFiltersOpen(v => !v)}
              style={{ display:'flex', alignItems:'center', gap:7, padding:'8px 14px', background: filtersOpen ? 'var(--gold-dim)' : 'var(--surface)', border: filtersOpen ? '1px solid var(--gold-glow)' : '1px solid var(--border)', borderRadius:'var(--radius-sm)', color: filtersOpen ? 'var(--gold2)' : 'var(--text2)', fontSize:13, fontWeight:500, cursor:'pointer', transition:'all 0.15s', whiteSpace:'nowrap' }}
            >
              <Filter size={13}/> Filters {hasFilters && <span style={{ background:'var(--gold)', color:'#0d0f14', borderRadius:10, padding:'0 5px', fontSize:10, fontWeight:700 }}>{[filterLedger,filterType,filterDateFrom,filterDateTo].filter(Boolean).length}</span>}
            </button>

            {/* Result count */}
            <div style={{ fontFamily:'var(--font-mono)', fontSize:12, color:'var(--text3)', whiteSpace:'nowrap' }}>
              <span style={{ color:'var(--text2)', fontWeight:600 }}>{filteredEntries.length}</span> entries
              {hasFilters && <> · <span style={{ color:'var(--gold2)' }}>₹{fmt(totalFiltered)}</span></>}
            </div>

            {hasFilters && (
              <button onClick={clearFilters} style={{ display:'flex', alignItems:'center', gap:5, padding:'6px 11px', background:'var(--red-dim)', border:'1px solid rgba(248,113,113,0.2)', borderRadius:'var(--radius-sm)', color:'var(--red)', fontSize:12, fontWeight:500, cursor:'pointer' }}>
                <X size={12}/> Clear
              </button>
            )}
          </div>

          {/* Advanced filters row */}
          {filtersOpen && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:12, marginTop:14, paddingTop:14, borderTop:'1px solid var(--border)' }}>
              <div className="form-group">
                <label>Ledger</label>
                <select value={filterLedger} onChange={e => setFilterLedger(e.target.value)}>
                  <option value="">All Ledgers</option>
                  {data.ledgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Entry Type</label>
                <select value={filterType} onChange={e => setFilterType(e.target.value)}>
                  <option value="">All Types</option>
                  <option value="item_send">📦 Item Send</option>
                  <option value="cash_send">💸 Cash Send</option>
                  <option value="cash_receive">💰 Cash Receive</option>
                </select>
              </div>
              <div className="form-group">
                <label>Date From</label>
                <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)}/>
              </div>
              <div className="form-group">
                <label>Date To</label>
                <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)}/>
              </div>
            </div>
          )}
        </div>

        {/* ── ENTRIES TABLE ── */}
        <div className="card" style={{ padding:0, marginTop:4 }}>
          <div className="table-wrap" style={{ border:'none' }}>
            {filteredEntries.length === 0 ? (
              <div className="empty-state">
                <Search size={36}/>
                <p>{hasFilters ? 'No entries match your filters.' : 'No entries yet. Record your first transaction above.'}</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th><th>Type</th><th>Ledger</th><th>Items / Details</th>
                    <th style={{ textAlign:'right' }}>Total Value</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEntries.map(e => (
                    <RecentEntryRow key={e.id} entry={e}
                      getLedgerName={getLedgerName} getItemName={getItemName} getItemUnit={getItemUnit}
                      onDelete={() => deleteEntry(e.id)}
                      onEdit={() => setEditingEntry(e)}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function RecentEntryRow({ entry: e, getLedgerName, getItemName, getItemUnit, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false)
  const itemLines = e.items ? e.items : (e.itemId ? [{ itemId:e.itemId, qty:e.qty, rate:e.rate, value:e.value }] : null)
  const isMulti = e.type === 'item_send' && itemLines && itemLines.length > 1

  return (
    <>
      <tr style={{ cursor: isMulti ? 'pointer' : 'default' }} onClick={() => isMulti && setExpanded(x => !x)}>
        <td className="mono" style={{ fontSize:12, color:'var(--text3)' }}>{new Date(e.date).toLocaleDateString('en-IN')}</td>
        <td><EntryTypeBadge type={e.type}/></td>
        <td style={{ color:'var(--text)', fontWeight:500 }}>{getLedgerName(e.ledgerId)}</td>
        <td style={{ color:'var(--text2)', fontSize:13 }}>
          {e.type === 'item_send' && itemLines ? (
            itemLines.length === 1
              ? <span>{getItemName(itemLines[0].itemId)} <span style={{ color:'var(--text3)', fontFamily:'var(--font-mono)', fontSize:11 }}>({itemLines[0].qty} {getItemUnit(itemLines[0].itemId)} @ ₹{fmt(itemLines[0].rate)})</span></span>
              : <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <span className="badge badge-gold">{itemLines.length} items</span>
                  <span style={{ color:'var(--text3)', fontSize:12 }}>{expanded ? '▲ collapse' : '▼ expand'}</span>
                </span>
          ) : (e.narration || '—')}
        </td>
        <td style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontWeight:600, color: e.type==='cash_receive' ? 'var(--green)' : 'var(--red)' }}>
          ₹{fmt(e.value)}
        </td>
        <td style={{ textAlign:'right', paddingRight:10 }}>
          <div style={{ display:'flex', gap:6, justifyContent:'flex-end' }}>
            <button onClick={ev => { ev.stopPropagation(); onEdit() }}
              style={{ display:'flex', alignItems:'center', gap:4, padding:'5px 10px', background:'var(--gold-dim)', color:'var(--gold2)', border:'1px solid var(--gold-glow)', borderRadius:6, fontSize:12, fontWeight:500, cursor:'pointer', transition:'all 0.15s' }}>
              <Pencil size={11}/> Edit
            </button>
            <button className="btn-danger" onClick={ev => { ev.stopPropagation(); onDelete() }}><Trash2 size={12}/></button>
          </div>
        </td>
      </tr>
      {expanded && isMulti && (
        <tr>
          <td colSpan={6} style={{ padding:0 }}>
            <div style={{ background:'rgba(201,168,76,0.04)', borderTop:'1px solid var(--border)', padding:'6px 24px 10px' }}>
              <table style={{ width:'60%' }}>
                <thead>
                  <tr>{[['Item','left'],['Qty','right'],['Rate','right'],['Value','right']].map(([h,a]) => (
                    <th key={h} style={{ background:'none', border:'none', fontSize:10, fontFamily:'var(--font-mono)', letterSpacing:0.8, textTransform:'uppercase', color:'var(--text3)', padding:'4px 8px', textAlign:a }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {itemLines.map((line, i) => (
                    <tr key={i} style={{ borderBottom: i < itemLines.length-1 ? '1px solid var(--border)' : 'none' }}>
                      <td style={{ padding:'5px 8px', color:'var(--text2)', fontSize:13 }}>{getItemName(line.itemId)}</td>
                      <td style={{ padding:'5px 8px', fontFamily:'var(--font-mono)', fontSize:12, color:'var(--text2)', textAlign:'right' }}>{line.qty} {getItemUnit(line.itemId)}</td>
                      <td style={{ padding:'5px 8px', fontFamily:'var(--font-mono)', fontSize:12, color:'var(--text2)', textAlign:'right' }}>₹{fmt(line.rate)}</td>
                      <td style={{ padding:'5px 8px', fontFamily:'var(--font-mono)', fontSize:12, fontWeight:600, color:'var(--gold2)', textAlign:'right' }}>₹{fmt(line.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function EntryTypeBtn({ active, onClick, icon, label, desc, color }) {
  const rgbMap = { 'var(--gold)':'201,168,76','var(--red)':'248,113,113','var(--green)':'74,222,128' }
  return (
    <button onClick={onClick} style={{ flex:1, padding:'16px 18px', borderRadius:'var(--radius)', background: active ? `rgba(${rgbMap[color]},0.12)` : 'var(--surface)', border: active ? `1.5px solid ${color}` : '1px solid var(--border)', display:'flex', alignItems:'flex-start', gap:12, cursor:'pointer', transition:'all 0.18s', textAlign:'left' }}>
      <span style={{ color: active ? color : 'var(--text3)', marginTop:2 }}>{icon}</span>
      <span>
        <div style={{ color: active ? color : 'var(--text)', fontWeight:600, fontSize:14, marginBottom:2 }}>{label}</div>
        <div style={{ color:'var(--text3)', fontSize:12 }}>{desc}</div>
      </span>
    </button>
  )
}

function EntryTypeBadge({ type }) {
  const map = { item_send:['badge-gold','📦 Item'], cash_send:['badge-red','💸 Cash Out'], cash_receive:['badge-green','💰 Cash In'] }
  const [cls, label] = map[type] || ['','']
  return <span className={`badge ${cls}`} style={{ fontSize:11 }}>{label}</span>
}
