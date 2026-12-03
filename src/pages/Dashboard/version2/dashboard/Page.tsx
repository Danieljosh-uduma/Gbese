import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Store, Wallet, Send, ClipboardList } from 'lucide-react'
import AppShell from '../../../../components/layout/AppShell/AppShell'
import BalanceCard from '../../../../components/layout/BalanceCard/BalanceCard'
import QuickActions from '../../../../components/layout/Action/ActionButtons'
import TxList from '../../../../components/layout/TxList/TxList'
import { useAccountRefresh, useTransactions } from '../../../../hooks/useAccount'
import { useAuth } from '../../../../hooks/useAuth'
import { useType } from '../../../../hooks/useType'
import '../../dashboard.css'

// Sample listings until the API exposes open debts to benefactors.
const featured = [
  { amount: 40000, ret: 9.8, story: 'Jamal’s teaching certification loan', source: 'Carbon' },
  { amount: 50000, ret: 12.2, story: 'Maria’s surgery bill', source: 'FairMoney' },
  { amount: 60000, ret: 13.6, story: 'Luisa clearing a credit card', source: 'GTBank' },
  { amount: 10000, ret: 4.2, story: 'Ahmed’s final semester fees', source: 'QuickCredit' },
]

type Filter = 'All' | 'Complete' | 'Pending' | 'Failed'

export default function DashboardBenefactor() {
  useAccountRefresh()
  const { user } = useAuth()
  const { BASE_URL } = useType()
  const { data, loading, error } = useTransactions()
  const [filter, setFilter] = useState<Filter>('All')
  const b = user?.type === 'benefactor' ? user : null
  const shown = data.filter(t => filter === 'All' || t.status === filter).slice(0, 6)

  return (
    <AppShell>
      <BalanceCard stub={
        <>
          <span className="stub-group">
            <span className="stub-label">Return on helping</span>
            <span className="stub-value">{(b?.RIO ?? 0).toFixed(1)}%</span>
          </span>
          <span className="stub-sub">Across every debt you’ve taken on</span>
        </>
      } />

      <dl className="dash-stats">
        <div><dt>Total paid toward debts</dt><dd>₦{(b?.amountInvested ?? 0).toLocaleString('en-NG')}</dd></div>
        <div><dt>People helped</dt><dd>{b?.helped ?? 0}</dd></div>
        <div><dt>Gbese coins earned</dt><dd>{user?.coins ?? 0}</dd></div>
      </dl>

      <QuickActions actions={[
        { to: `${BASE_URL}/marketplace`, label: 'Browse the marketplace', icon: Store, primary: true },
        { to: `${BASE_URL}/fund-account`, label: 'Add money', icon: Wallet },
        { to: `${BASE_URL}/send-money`, label: 'Send money', icon: Send },
        { to: `${BASE_URL}/history`, label: 'Transactions', icon: ClipboardList },
      ]} />

      <section aria-labelledby="opps-h" style={{ marginBottom: '3rem' }}>
        <div className="g-section-head">
          <div>
            <h2 id="opps-h">Debts looking for a benefactor</h2>
            <p>Sample listings. The return is what the beneficiary offers on top of the amount.</p>
          </div>
        </div>
        <ul className="opps">
          {featured.map(f => (
            <li key={f.story} className="g-slip g-slip--outline opp">
              <div className="g-slip__body">
                <span className="opp__label">{f.source}</span>
                <span className="g-figure opp__amount"><small>₦</small>{f.amount.toLocaleString('en-NG')}</span>
                <span className="opp__story">{f.story}</span>
              </div>
              <div className="g-slip__stub">
                <span className="opp__label">Return</span>
                <span className="opp__return">{f.ret}%</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="act-h">
        <div className="g-section-head">
          <h2 id="act-h">Recent activity</h2>
          <Link className="g-link" to={`${BASE_URL}/history`}>See all</Link>
        </div>
        <div className="g-segment" style={{ marginBottom: '1rem' }}>
          {(['All', 'Complete', 'Pending', 'Failed'] as Filter[]).map(f => (
            <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        {error ? <p className="g-error">{error}</p>
          : loading ? <div className="debts-skel" aria-busy="true" />
          : shown.length === 0 ? <p className="dash-quiet">No {filter === 'All' ? '' : filter.toLowerCase() + ' '}activity yet.</p>
          : <TxList items={shown} />}
      </section>
    </AppShell>
  )
}
