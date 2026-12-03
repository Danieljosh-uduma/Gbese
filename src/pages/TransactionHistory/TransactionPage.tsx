import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import TransactionDetails from './Modal/TransactionDetails'
import TxList, { TxAmount, TxIcon, txTitle } from '../../components/layout/TxList/TxList'
import { Transaction, useTransactions } from '../../hooks/useAccount'
import { MONEY_IN, parseApiDate, shortDate } from '../../services/format'
import './TransactionPage.css'

type Tab = 'all' | 'debt' | 'in' | 'out'
const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'debt', label: 'Debt transfers' },
  { id: 'in', label: 'Money in' },
  { id: 'out', label: 'Money out' },
]

function kind(t: Transaction): Tab {
  if (t.type === 'Debt Transfer' || t.type === 'Debt Payment') return 'debt'
  return MONEY_IN.includes(t.type) ? 'in' : 'out'
}

export default function TransactionsPage() {
  const [tab, setTab] = useState<Tab>('all')
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selected, setSelected] = useState<Transaction | null>(null)
  const { data, loading, error, reload } = useTransactions()

  const filtered = useMemo(() => data.filter(t => {
    const d = parseApiDate(t.createdAt)
    if (from && d && d < new Date(from)) return false
    if (to && d && d > new Date(to + 'T23:59:59')) return false
    if (tab !== 'all' && kind(t) !== tab) return false
    if (status && t.status !== status) return false
    const q = search.trim().toLowerCase()
    return !q || [t.recipient, t.type, t.debtSource, t.transferId, t.note].some(v => v?.toLowerCase().includes(q))
  }), [data, tab, status, search, from, to])

  const filtersOn = status || search || from || to
  const clear = () => { setStatus(''); setSearch(''); setFrom(''); setTo('') }

  return (
    <div className="hist">
      <header className="g-page-head">
        <h1>Transactions</h1>
        <p>Everything that has moved in and out of your Gbese account.</p>
      </header>

      <div className="g-segment" role="group" aria-label="Transaction type">
        {TABS.map(t => <button key={t.id} aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>)}
      </div>

      <div className="hist-filters">
        <label className="g-search hist-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search transactions</span>
          <input type="search" placeholder="Search name, reference or note" value={search} onChange={e => setSearch(e.target.value)} />
        </label>
        <label className="hist-filter"><span>Status</span>
          <select value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">Any</option><option>Complete</option><option>Pending</option><option>Failed</option>
          </select>
        </label>
        <label className="hist-filter"><span>From</span><input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label className="hist-filter"><span>To</span><input type="date" value={to} onChange={e => setTo(e.target.value)} /></label>
        {filtersOn && <button className="g-btn g-btn--quiet g-btn--sm" onClick={clear}>Clear filters</button>}
      </div>

      {loading ? <div className="debts-skel" style={{ height: 280 }} aria-busy="true" />
        : error ? (
          <div className="g-empty"><h3>Transactions didn’t load</h3><p>{error}</p><button className="g-btn g-btn--sm" onClick={reload}>Try again</button></div>
        ) : filtered.length === 0 ? (
          <div className="g-empty">
            <h3>{data.length === 0 ? 'No transactions yet' : 'Nothing matches these filters'}</h3>
            <p>{data.length === 0 ? 'When you add money, send money or list a debt, it shows up here.' : 'Try a different date range or clear the filters.'}</p>
            {filtersOn && <button className="g-btn g-btn--sm g-btn--ghost" onClick={clear}>Clear filters</button>}
          </div>
        ) : (
          <>
            <div className="g-table-wrap hist-table">
              <table className="g-table">
                <thead><tr><th>Transaction</th><th>Date</th><th>Reference</th><th>Status</th><th className="num">Amount</th></tr></thead>
                <tbody>
                  {filtered.map((t, i) => (
                    <tr key={t._id ?? i} onClick={() => setSelected(t)} tabIndex={0} onKeyDown={e => e.key === 'Enter' && setSelected(t)}>
                      <td><span className="hist-cell"><TxIcon t={t} /><span><strong>{txTitle(t)}</strong><span className="hist-type">{t.type}</span></span></span></td>
                      <td className="muted">{shortDate(t.createdAt)}</td>
                      <td className="muted">{t.transferId ?? '—'}</td>
                      <td><span className={`g-chip g-chip--${t.status.toLowerCase()}`}>{t.status}</span></td>
                      <td className="num"><TxAmount t={t} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="hist-list"><TxList items={filtered} onSelect={setSelected} /></div>
          </>
        )}

      {selected && <TransactionDetails transaction={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
