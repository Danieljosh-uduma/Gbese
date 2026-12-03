import { Link } from 'react-router-dom'
import { Repeat, Wallet, Send, Store } from 'lucide-react'
import AppShell from '../../../components/layout/AppShell/AppShell'
import BalanceCard from '../../../components/layout/BalanceCard/BalanceCard'
import QuickActions from '../../../components/layout/Action/ActionButtons'
import ActiveDebtsSection from '../../../components/layout/ActiveDebt/ActiveDebtsSection'
import TxList from '../../../components/layout/TxList/TxList'
import { useAccountRefresh, useTransactions } from '../../../hooks/useAccount'
import { useAuth } from '../../../hooks/useAuth'
import { useType } from '../../../hooks/useType'
import '../dashboard.css'

export default function DashboardPage() {
    useAccountRefresh()
    const { user } = useAuth()
    const { BASE_URL } = useType()
    const { data, loading, error } = useTransactions()
    const limit = user?.creditLimit ?? 0

    return (
        <AppShell>
            <BalanceCard stub={
                <>
                    <span className="stub-group">
                        <span className="stub-label">Credit limit</span>
                        <span className="stub-value">₦{limit.toLocaleString('en-NG')}</span>
                    </span>
                    <span className="stub-sub">The most you can list at once</span>
                </>
            } />

            <QuickActions actions={[
                { to: `${BASE_URL}/debt-transfer`, label: 'Transfer a debt', icon: Repeat, primary: true },
                { to: `${BASE_URL}/fund-account`, label: 'Add money', icon: Wallet },
                { to: `${BASE_URL}/send-money`, label: 'Send money', icon: Send },
                { to: `${BASE_URL}/marketplace`, label: 'Find a benefactor', icon: Store },
            ]} />

            <div className="dash-grid">
                <ActiveDebtsSection items={data} loading={loading} />

                <section aria-labelledby="recent-h">
                    <div className="g-section-head">
                        <h2 id="recent-h">Recent activity</h2>
                        <Link className="g-link" to={`${BASE_URL}/history`}>See all</Link>
                    </div>
                    {error ? <p className="g-error">{error}</p>
                        : loading ? <div className="debts-skel" aria-busy="true" />
                        : data.length === 0 ? <p className="dash-quiet">No transactions yet. Add money to get started.</p>
                        : <TxList items={data.slice(0, 5)} />}
                </section>
            </div>
        </AppShell>
    )
}
