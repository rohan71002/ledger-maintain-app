import React, { useState } from 'react'
import { useData } from '../context/DataContext'
import { Plus, Trash2, Package, BookOpen, Tag, Hash } from 'lucide-react'

export default function MasterPage() {
  const { data, addItem, deleteItem, addLedger, deleteLedger } = useData()
  const [tab, setTab] = useState('items')

  // Item form
  const [itemName, setItemName] = useState('')
  const [itemUnit, setItemUnit] = useState('')

  // Ledger form
  const [ledgerName, setLedgerName] = useState('')
  const [ledgerType, setLedgerType] = useState('party')

  const handleAddItem = () => {
    if (!itemName.trim()) return
    addItem({ name: itemName.trim(), unit: itemUnit.trim() || 'pcs' })
    setItemName('')
    setItemUnit('')
  }

  const handleAddLedger = () => {
    if (!ledgerName.trim()) return
    addLedger({ name: ledgerName.trim(), type: ledgerType })
    setLedgerName('')
    setLedgerType('party')
  }

  return (
    <div className="animate-in">
      <div className="page-header">
        <h2>Master</h2>
        <p>Manage your items and ledger accounts</p>
      </div>

      <div className="page-body">
        <div className="page-tabs">
          <button className={`page-tab ${tab === 'items' ? 'active' : ''}`} onClick={() => setTab('items')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Package size={14} /> Items ({data.items.length})</span>
          </button>
          <button className={`page-tab ${tab === 'ledgers' ? 'active' : ''}`} onClick={() => setTab('ledgers')}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><BookOpen size={14} /> Ledgers ({data.ledgers.length})</span>
          </button>
        </div>

        {tab === 'items' && (
          <>
            <div className="card">
              <div className="card-title"><Plus size={16} /> Add New Item</div>
              <div className="form-grid form-grid-3" style={{ alignItems: 'end' }}>
                <div className="form-group">
                  <label>Item Name</label>
                  <input
                    value={itemName}
                    onChange={e => setItemName(e.target.value)}
                    placeholder="e.g. Rice, Wheat, Cloth…"
                    onKeyDown={e => e.key === 'Enter' && handleAddItem()}
                  />
                </div>
                <div className="form-group">
                  <label>Unit</label>
                  <input
                    value={itemUnit}
                    onChange={e => setItemUnit(e.target.value)}
                    placeholder="pcs, kg, mtr, ltr…"
                    onKeyDown={e => e.key === 'Enter' && handleAddItem()}
                  />
                </div>
                <div>
                  <button className="btn-primary" onClick={handleAddItem} style={{ width: '100%' }}>
                    <Plus size={16} /> Add Item
                  </button>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrap" style={{ border: 'none' }}>
                {data.items.length === 0 ? (
                  <div className="empty-state">
                    <Package size={40} />
                    <p>No items yet. Add your first item above.</p>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Item Name</th>
                        <th>Unit</th>
                        <th>Added On</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.items.map((item, i) => (
                        <tr key={item.id}>
                          <td className="mono" style={{ color: 'var(--text3)' }}>{i + 1}</td>
                          <td style={{ color: 'var(--text)', fontWeight: 500 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Tag size={13} style={{ color: 'var(--gold)', flexShrink: 0 }} />
                              {item.name}
                            </span>
                          </td>
                          <td>
                            <span className="badge badge-blue">{item.unit}</span>
                          </td>
                          <td className="mono" style={{ color: 'var(--text3)', fontSize: 12 }}>
                            {new Date(item.createdAt).toLocaleDateString('en-IN')}
                          </td>
                          <td style={{ textAlign: 'right', paddingRight: 16 }}>
                            <button className="btn-danger" onClick={() => deleteItem(item.id)}>
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}

        {tab === 'ledgers' && (
          <>
            <div className="card">
              <div className="card-title"><Plus size={16} /> Add New Ledger</div>
              <div className="form-grid form-grid-3" style={{ alignItems: 'end' }}>
                <div className="form-group">
                  <label>Ledger Name</label>
                  <input
                    value={ledgerName}
                    onChange={e => setLedgerName(e.target.value)}
                    placeholder="Party name, Bank, Cash…"
                    onKeyDown={e => e.key === 'Enter' && handleAddLedger()}
                  />
                </div>
                <div className="form-group">
                  <label>Ledger Type</label>
                  <select value={ledgerType} onChange={e => setLedgerType(e.target.value)}>
                    <option value="party">Party / Customer</option>
                    <option value="supplier">Supplier / Vendor</option>
                    <option value="bank">Bank Account</option>
                    <option value="cash">Cash Account</option>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <button className="btn-primary" onClick={handleAddLedger} style={{ width: '100%' }}>
                    <Plus size={16} /> Add Ledger
                  </button>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrap" style={{ border: 'none' }}>
                {data.ledgers.length === 0 ? (
                  <div className="empty-state">
                    <BookOpen size={40} />
                    <p>No ledgers yet. Add your first ledger above.</p>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Ledger Name</th>
                        <th>Type</th>
                        <th>Added On</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.ledgers.map((ledger, i) => (
                        <tr key={ledger.id}>
                          <td className="mono" style={{ color: 'var(--text3)' }}>{i + 1}</td>
                          <td style={{ color: 'var(--text)', fontWeight: 500 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <BookOpen size={13} style={{ color: 'var(--gold)', flexShrink: 0 }} />
                              {ledger.name}
                            </span>
                          </td>
                          <td>
                            <LedgerTypeBadge type={ledger.type} />
                          </td>
                          <td className="mono" style={{ color: 'var(--text3)', fontSize: 12 }}>
                            {new Date(ledger.createdAt).toLocaleDateString('en-IN')}
                          </td>
                          <td style={{ textAlign: 'right', paddingRight: 16 }}>
                            <button className="btn-danger" onClick={() => deleteLedger(ledger.id)}>
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function LedgerTypeBadge({ type }) {
  const map = {
    party: ['badge-gold', 'Party'],
    supplier: ['badge-blue', 'Supplier'],
    bank: ['badge-blue', 'Bank'],
    cash: ['badge-green', 'Cash'],
    expense: ['badge-red', 'Expense'],
    income: ['badge-green', 'Income'],
    other: ['', 'Other'],
  }
  const [cls, label] = map[type] || ['', type]
  return <span className={`badge ${cls}`}>{label}</span>
}
