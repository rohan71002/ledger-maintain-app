import React from 'react'
import { useData } from '../context/DataContext'
import { BookOpen, Package, Activity, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react'

const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Dashboard({ onNavigate }) {
  const { data, getLedgerBalance } = useData()

  const totalEntries = data.entries.length
  const totalLedgers = data.ledgers.length
  const totalItems = data.items.length

  // Total cash in/out across all ledgers
  const totals = data.entries.reduce((acc, e) => {
    if (e.type === 'cash_receive') acc.cashIn += (e.value || 0)
    if (e.type === 'cash_send') acc.cashOut += (e.value || 0)
    if (e.type === 'item_send') acc.itemValue += (e.value || 0)
    return acc
  }, { cashIn: 0, cashOut: 0, itemValue: 0 })

  const recentEntries = [...data.entries].reverse().slice(0, 5)
  const getItemName = (id) => data.items.find(i => i.id === id)?.name || '—'
  const getLedgerName = (id) => data.ledgers.find(l => l.id === id)?.name || '—'

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of your accounts and recent activity</p>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Ledger Accounts</div>
            <div className="stat-value">{totalLedgers}</div>
            <div className="stat-sub">accounts active</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Items</div>
            <div className="stat-value">{totalItems}</div>
            <div className="stat-sub">in master</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Entries</div>
            <div className="stat-value">{totalEntries}</div>
            <div className="stat-sub">transactions</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Goods Dispatched</div>
            <div className="stat-value" style={{ fontSize: 18 }}>₹{fmt(totals.itemValue)}</div>
            <div className="stat-sub">total item value</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Cash Summary */}
          <div className="card">
            <div className="card-title"><Activity size={15} /> Cash Summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <CashRow label="Total Cash Received" value={totals.cashIn} color="var(--green)" icon={<TrendingUp size={16} />} />
              <CashRow label="Total Cash Sent" value={totals.cashOut} color="var(--red)" icon={<TrendingDown size={16} />} />
              <div style={{ height: 1, background: 'var(--border)' }} />
              <CashRow
                label="Net Position"
                value={Math.abs(totals.cashIn - totals.cashOut)}
                color={totals.cashIn >= totals.cashOut ? 'var(--green)' : 'var(--red)'}
                icon={totals.cashIn >= totals.cashOut ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                suffix={totals.cashIn >= totals.cashOut ? '(In)' : '(Out)'}
              />
            </div>
          </div>

          {/* Ledger Balances */}
          <div className="card">
            <div className="card-title"><BookOpen size={15} /> Ledger Balances</div>
            {data.ledgers.length === 0 ? (
              <div style={{ color: 'var(--text3)', fontSize: 13, padding: '12px 0' }}>No ledgers yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.ledgers.slice(0, 6).map(ledger => {
                  const { balance } = getLedgerBalance(ledger.id)
                  return (
                    <div key={ledger.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ fontSize: 13.5, color: 'var(--text2)' }}>{ledger.name}</span>
                      <span style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 13,
                        fontWeight: 600,
                        color: balance === 0 ? 'var(--text3)' : balance > 0 ? 'var(--red)' : 'var(--green)'
                      }}>
                        {balance === 0 ? 'Settled' : `₹${fmt(Math.abs(balance))} ${balance > 0 ? 'Dr' : 'Cr'}`}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Recent Entries */}
        <div className="card" style={{ padding: 0, marginTop: 20 }}>
          <div style={{ padding: '16px 20px 12px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="card-title" style={{ marginBottom: 0 }}><Activity size={15} /> Recent Activity</div>
          </div>
          <div className="table-wrap" style={{ border: 'none' }}>
            {recentEntries.length === 0 ? (
              <div className="empty-state">
                <Activity size={36} />
                <p>No transactions yet. Go to Entry Form to get started.</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Ledger</th>
                    <th>Type</th>
                    <th>Details</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentEntries.map(e => (
                    <tr key={e.id}>
                      <td className="mono" style={{ color: 'var(--text3)', fontSize: 12 }}>
                        {new Date(e.date).toLocaleDateString('en-IN')}
                      </td>
                      <td style={{ fontWeight: 500 }}>{getLedgerName(e.ledgerId)}</td>
                      <td>
                        <span style={{ fontSize: 12, color: e.type === 'cash_receive' ? 'var(--green)' : e.type === 'cash_send' ? 'var(--red)' : 'var(--gold2)' }}>
                          {e.type === 'item_send' ? '📦 Item' : e.type === 'cash_send' ? '💸 Cash Out' : '💰 Cash In'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text3)', fontSize: 13 }}>
                        {e.type === 'item_send' ? getItemName(e.itemId) : e.narration || '—'}
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: e.type === 'cash_receive' ? 'var(--green)' : 'var(--red)' }}>
                        ₹{fmt(e.value)}
                      </td>
                    </tr>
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

function CashRow({ label, value, color, icon, suffix }) {
  const fmt = (n) => Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text2)', fontSize: 13.5 }}>
        <span style={{ color }}>{icon}</span>
        {label}
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color, fontSize: 15 }}>
        ₹{fmt(value)} {suffix && <span style={{ fontSize: 12, fontWeight: 400 }}>{suffix}</span>}
      </div>
    </div>
  )
}
