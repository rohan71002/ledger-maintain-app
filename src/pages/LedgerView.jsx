import React, { useState, useRef } from 'react'
import { useData } from '../context/DataContext'
import { BookOpen, Scale, TrendingUp, TrendingDown, Image, FileSpreadsheet, ChevronDown } from 'lucide-react'

const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function LedgerView() {
  const { data, getLedgerBalance } = useData()
  const [selectedLedgerId, setSelectedLedgerId] = useState('')
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const ledgerRef = useRef(null)

  const ledger = data.ledgers.find(l => l.id === selectedLedgerId)
  const isCashLedger = ledger && (ledger.type === 'cash' || ledger.type === 'bank')

  const entries = selectedLedgerId
    ? data.entries
        .filter(e => isCashLedger ? e.cashLedgerId === selectedLedgerId : e.ledgerId === selectedLedgerId)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
    : []

  const balance = selectedLedgerId ? getLedgerBalance(selectedLedgerId) : null

  const getItemName = (id) => data.items.find(i => i.id === id)?.name || '—'
  const getItemUnit = (id) => data.items.find(i => i.id === id)?.unit || ''
  const getLedgerName = (id) => data.ledgers.find(l => l.id === id)?.name || '—'

  const drEntries = isCashLedger
    ? entries.filter(e => e.type === 'cash_receive')
    : entries.filter(e => e.type === 'item_send' || e.type === 'cash_send')
  const crEntries = isCashLedger
    ? entries.filter(e => e.type === 'cash_send')
    : entries.filter(e => e.type === 'cash_receive')

  // ── EXPORT PNG ────────────────────────────────────────────────────────────
  const exportPNG = async () => {
    setExportMenuOpen(false)
    if (!ledgerRef.current) return
    try {
      const html2canvas = (await import('html2canvas')).default
      const canvas = await html2canvas(ledgerRef.current, {
        backgroundColor: '#13161e',
        scale: 2,
        useCORS: true,
        logging: false,
      })
      const link = document.createElement('a')
      link.download = `ledger_${ledger.name.replace(/\s+/g,'_')}_${new Date().toISOString().slice(0,10)}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (e) {
      alert('PNG export failed. Make sure html2canvas is installed (npm install).')
    }
  }

  // ── EXPORT EXCEL ──────────────────────────────────────────────────────────
  const exportExcel = async () => {
    setExportMenuOpen(false)
    try {
      const XLSX = (await import('xlsx')).default || (await import('xlsx'))
      const rows = []

      rows.push([`LEDGER: ${ledger.name.toUpperCase()}`, '', '', '', '', '', '', ''])
      rows.push([`Exported: ${new Date().toLocaleDateString('en-IN')}`, '', '', '', '', '', '', ''])
      rows.push([])
      rows.push(['DR SIDE', '', '', '', 'CR SIDE', '', '', ''])
      rows.push(['Date', 'Particulars', 'Item Detail', 'Amount (₹)', 'Date', 'Particulars', 'Item Detail', 'Amount (₹)'])

      const maxLen = Math.max(drEntries.length, crEntries.length)

      // Expand multi-item dr entries into flat rows
      const drRows = []
      drEntries.forEach(e => {
        if (e.type === 'item_send') {
          const lines = e.items ? e.items : (e.itemId ? [{ itemId: e.itemId, qty: e.qty, rate: e.rate, value: e.value }] : [])
          lines.forEach((line, li) => {
            drRows.push({
              date: li === 0 ? new Date(e.date).toLocaleDateString('en-IN') : '',
              particulars: li === 0 ? `To ${getItemName(line.itemId)}` : `  ${getItemName(line.itemId)}`,
              detail: `${line.qty} ${getItemUnit(line.itemId)} @ ₹${fmt(line.rate)}`,
              amount: line.value,
            })
          })
          if (lines.length > 1) drRows.push({ date:'', particulars:'  Subtotal', detail:'', amount: e.value })
        } else {
          const label = isCashLedger ? `To ${getLedgerName(e.ledgerId)}` : 'To Cash A/c'
          drRows.push({ date: new Date(e.date).toLocaleDateString('en-IN'), particulars: label, detail: e.narration || '', amount: e.value })
        }
      })

      const crRows = crEntries.map(e => ({
        date: new Date(e.date).toLocaleDateString('en-IN'),
        particulars: isCashLedger ? `By ${getLedgerName(e.ledgerId)}` : 'By Cash A/c',
        detail: e.narration || '',
        amount: e.value,
      }))

      const maxR = Math.max(drRows.length, crRows.length)
      for (let i = 0; i < maxR; i++) {
        const dr = drRows[i] || { date:'', particulars:'', detail:'', amount:'' }
        const cr = crRows[i] || { date:'', particulars:'', detail:'', amount:'' }
        rows.push([dr.date, dr.particulars, dr.detail, dr.amount || '', cr.date, cr.particulars, cr.detail, cr.amount || ''])
      }

      // Totals
      rows.push([])
      rows.push(['', 'Total Dr', '', balance.totalDebit, '', 'Total Cr', '', balance.totalCredit])
      rows.push([])
      const balLabel = balance.balance >= 0 ? 'Balance Due (Dr)' : 'Balance Due (Cr)'
      rows.push(['', balLabel, '', Math.abs(balance.balance), '', '', '', ''])

      const ws = XLSX.utils.aoa_to_sheet(rows)
      ws['!cols'] = [{ wch:14 },{ wch:30 },{ wch:28 },{ wch:14 },{ wch:14 },{ wch:30 },{ wch:28 },{ wch:14 }]

      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, ledger.name.slice(0,31))
      XLSX.writeFile(wb, `ledger_${ledger.name.replace(/\s+/g,'_')}_${new Date().toISOString().slice(0,10)}.xlsx`)
    } catch (e) {
      console.error(e)
      alert('Excel export failed. Make sure xlsx is installed (npm install).')
    }
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>Ledger View</h2>
        <p>View account transactions in traditional T-format</p>
      </div>

      <div className="page-body">
        {/* Selector + Export */}
        <div className="card">
          <div style={{ display:'flex', gap:16, alignItems:'flex-end' }}>
            <div className="form-group" style={{ flex:1 }}>
              <label>Select Ledger Account</label>
              <select value={selectedLedgerId} onChange={e => setSelectedLedgerId(e.target.value)}>
                <option value="">— Choose a Ledger —</option>
                {data.ledgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>

            {selectedLedgerId && ledger && (
              <div style={{ position:'relative' }}>
                <button
                  className="btn-primary"
                  onClick={() => setExportMenuOpen(v => !v)}
                  style={{ display:'flex', alignItems:'center', gap:8 }}
                >
                  Export <ChevronDown size={14}/>
                </button>
                {exportMenuOpen && (
                  <>
                    <div style={{ position:'fixed', inset:0, zIndex:99 }} onClick={() => setExportMenuOpen(false)}/>
                    <div style={{
                      position:'absolute', top:'calc(100% + 6px)', right:0,
                      background:'var(--bg2)', border:'1px solid var(--border)',
                      borderRadius:'var(--radius-sm)', padding:6, zIndex:100,
                      boxShadow:'var(--shadow-lg)', minWidth:170,
                    }}>
                      <button onClick={exportPNG} style={{
                        display:'flex', alignItems:'center', gap:10, padding:'9px 14px',
                        width:'100%', background:'none', color:'var(--text2)',
                        fontSize:13.5, fontWeight:500, borderRadius:6, transition:'all 0.15s',
                        border:'none', cursor:'pointer',
                      }}
                        onMouseEnter={e => e.currentTarget.style.background='var(--surface)'}
                        onMouseLeave={e => e.currentTarget.style.background='none'}
                      >
                        <Image size={15} style={{ color:'var(--blue)' }}/> Export as PNG
                      </button>
                      <button onClick={exportExcel} style={{
                        display:'flex', alignItems:'center', gap:10, padding:'9px 14px',
                        width:'100%', background:'none', color:'var(--text2)',
                        fontSize:13.5, fontWeight:500, borderRadius:6, transition:'all 0.15s',
                        border:'none', cursor:'pointer',
                      }}
                        onMouseEnter={e => e.currentTarget.style.background='var(--surface)'}
                        onMouseLeave={e => e.currentTarget.style.background='none'}
                      >
                        <FileSpreadsheet size={15} style={{ color:'var(--green)' }}/> Export as Excel
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {!selectedLedgerId && (
          <div className="empty-state" style={{ marginTop:48 }}>
            <BookOpen size={48} style={{ margin:'0 auto 16px', display:'block' }}/>
            <p>Select a ledger above to view its account statement</p>
          </div>
        )}

        {selectedLedgerId && ledger && (
          <div ref={ledgerRef}>
            {/* Balance Summary */}
            <div className="ledger-balance-banner">
              <div>
                <div style={{ fontSize:11, fontFamily:'var(--font-mono)', letterSpacing:1, textTransform:'uppercase', color:'var(--text3)', marginBottom:4 }}>Account</div>
                <div style={{ fontFamily:'var(--font-serif)', fontSize:20, fontWeight:700, color:'var(--gold2)' }}>{ledger.name}</div>
              </div>
              <div style={{ width:1, height:40, background:'var(--border)' }}/>
              <SummaryItem label="Total Debit" value={`₹${fmt(balance.totalDebit)}`} color="var(--red)" icon={<TrendingDown size={16}/>}/>
              <div style={{ width:1, height:40, background:'var(--border)' }}/>
              <SummaryItem label="Total Credit" value={`₹${fmt(balance.totalCredit)}`} color="var(--green)" icon={<TrendingUp size={16}/>}/>
              <div style={{ width:1, height:40, background:'var(--border)' }}/>
              <SummaryItem
                label={balance.balance >= 0 ? 'Balance Due (Dr)' : 'Balance Due (Cr)'}
                value={`₹${fmt(Math.abs(balance.balance))}`}
                color={balance.balance >= 0 ? 'var(--red)' : 'var(--green)'}
                icon={<Scale size={16}/>}
              />
            </div>

            {/* T-Format Ledger */}
            <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', overflow:'hidden' }}>
              <div className="ledger-name-heading">{ledger.name.toUpperCase()}</div>

              <div className="ledger-t">
                {/* DR Side */}
                <div className="ledger-side dr">
                  <div className="ledger-side-header">
                    <span>Dr — Debit Side</span>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:12 }}>₹{fmt(balance.totalDebit)}</span>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'80px 1fr auto', padding:'6px 18px', background:'var(--surface)', fontSize:10, fontFamily:'var(--font-mono)', letterSpacing:0.8, textTransform:'uppercase', color:'var(--text3)', borderBottom:'1px solid var(--border)' }}>
                    <span>Date</span><span>Particulars</span><span style={{ textAlign:'right' }}>Amount</span>
                  </div>

                  {drEntries.length === 0 ? (
                    <div style={{ padding:'24px 18px', color:'var(--text3)', fontSize:13, textAlign:'center' }}>No debit entries</div>
                  ) : (
                    drEntries.map((e) => {
                      const itemLines = e.items ? e.items : (e.itemId ? [{ itemId:e.itemId, qty:e.qty, rate:e.rate, value:e.value }] : null)
                      if (e.type === 'item_send' && itemLines) {
                        return (
                          <React.Fragment key={e.id}>
                            {itemLines.map((line, li) => (
                              <div key={li} className="ledger-entry-row">
                                <span className="date">{li === 0 ? new Date(e.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short' }) : ''}</span>
                                <span className="particulars">To {getItemName(line.itemId)}{' '}<span style={{ color:'var(--text3)', fontSize:11 }}>({line.qty} {getItemUnit(line.itemId)} @ ₹{fmt(line.rate)})</span></span>
                                <span className="amt">₹{fmt(line.value)}</span>
                              </div>
                            ))}
                            {itemLines.length > 1 && (
                              <div style={{ display:'grid', gridTemplateColumns:'90px 1fr 1fr', padding:'4px 18px 6px', gap:8, background:'rgba(201,168,76,0.05)', borderBottom:'1px solid var(--border)', fontSize:11 }}>
                                <span/>
                                <span style={{ color:'var(--text3)', fontStyle:'italic' }}>Subtotal{e.narration ? ` · ${e.narration}` : ''}</span>
                                <span style={{ textAlign:'right', fontFamily:'var(--font-mono)', fontWeight:600, color:'var(--gold2)' }}>₹{fmt(e.value)}</span>
                              </div>
                            )}
                          </React.Fragment>
                        )
                      }
                      return (
                        <div key={e.id} className="ledger-entry-row">
                          <span className="date">{new Date(e.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}</span>
                          <span className="particulars">
                            {isCashLedger
                              ? <>To {getLedgerName(e.ledgerId)} {e.narration ? <span style={{ color:'var(--text3)', fontSize:11 }}>({e.narration})</span> : ''}</>
                              : <>To Cash A/c {e.narration ? <span style={{ color:'var(--text3)', fontSize:11 }}>({e.narration})</span> : ''}</>
                            }
                          </span>
                          <span className="amt">₹{fmt(e.value)}</span>
                        </div>
                      )
                    })
                  )}

                  {balance.totalCredit > balance.totalDebit && (
                    <div className="ledger-entry-row" style={{ borderTop:'1px dashed var(--border2)' }}>
                      <span className="date"></span>
                      <span className="particulars" style={{ color:'var(--text3)', fontStyle:'italic' }}>To Balance c/d</span>
                      <span className="amt">₹{fmt(balance.totalCredit - balance.totalDebit)}</span>
                    </div>
                  )}
                  <div className="ledger-total-row">
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:0.8 }}>Total</span>
                    <span style={{ fontFamily:'var(--font-mono)', fontWeight:600, color:'var(--red)' }}>₹{fmt(Math.max(balance.totalDebit, balance.totalCredit))}</span>
                  </div>
                </div>

                {/* CR Side */}
                <div className="ledger-side cr">
                  <div className="ledger-side-header">
                    <span>Cr — Credit Side</span>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:12 }}>₹{fmt(balance.totalCredit)}</span>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'80px 1fr auto', padding:'6px 18px', background:'var(--surface)', fontSize:10, fontFamily:'var(--font-mono)', letterSpacing:0.8, textTransform:'uppercase', color:'var(--text3)', borderBottom:'1px solid var(--border)' }}>
                    <span>Date</span><span>Particulars</span><span style={{ textAlign:'right' }}>Amount</span>
                  </div>

                  {crEntries.length === 0 ? (
                    <div style={{ padding:'24px 18px', color:'var(--text3)', fontSize:13, textAlign:'center' }}>No credit entries</div>
                  ) : (
                    crEntries.map((e) => (
                      <div key={e.id} className="ledger-entry-row">
                        <span className="date">{new Date(e.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}</span>
                        <span className="particulars">
                          {isCashLedger
                            ? <>By {getLedgerName(e.ledgerId)} {e.narration ? <span style={{ color:'var(--text3)', fontSize:11 }}>({e.narration})</span> : ''}</>
                            : <>By Cash A/c {e.narration ? <span style={{ color:'var(--text3)', fontSize:11 }}>({e.narration})</span> : ''}</>
                          }
                        </span>
                        <span className="amt">₹{fmt(e.value)}</span>
                      </div>
                    ))
                  )}

                  {balance.totalDebit > balance.totalCredit && (
                    <div className="ledger-entry-row" style={{ borderTop:'1px dashed var(--border2)' }}>
                      <span className="date"></span>
                      <span className="particulars" style={{ color:'var(--text3)', fontStyle:'italic' }}>By Balance c/d</span>
                      <span className="amt">₹{fmt(balance.totalDebit - balance.totalCredit)}</span>
                    </div>
                  )}
                  <div className="ledger-total-row">
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:0.8 }}>Total</span>
                    <span style={{ fontFamily:'var(--font-mono)', fontWeight:600, color:'var(--green)' }}>₹{fmt(Math.max(balance.totalDebit, balance.totalCredit))}</span>
                  </div>
                </div>
              </div>

              {/* Balance Footer */}
              <div style={{ padding:'14px 24px', background:'var(--surface)', borderTop:'1px solid var(--border)', display:'flex', alignItems:'center', gap:8, fontSize:13, fontFamily:'var(--font-mono)' }}>
                <Scale size={15} style={{ color:'var(--gold)' }}/>
                <span style={{ color:'var(--text3)' }}>Closing Balance:</span>
                <span style={{ fontWeight:700, color: balance.balance >= 0 ? 'var(--red)' : 'var(--green)', fontSize:15 }}>
                  ₹{fmt(Math.abs(balance.balance))} {balance.balance >= 0 ? 'Dr' : 'Cr'}
                </span>
                {balance.balance === 0 && <span className="badge badge-green" style={{ marginLeft:8 }}>Settled</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function SummaryItem({ label, value, color, icon }) {
  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, fontFamily:'var(--font-mono)', letterSpacing:0.8, textTransform:'uppercase', color:'var(--text3)', marginBottom:4 }}>
        <span style={{ color }}>{icon}</span>{label}
      </div>
      <div style={{ fontFamily:'var(--font-mono)', fontWeight:700, fontSize:18, color }}>{value}</div>
    </div>
  )
}
