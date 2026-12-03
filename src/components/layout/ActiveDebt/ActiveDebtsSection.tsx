import { Link } from 'react-router-dom'
import { Transaction } from '../../../hooks/useAccount'
import { useType } from '../../../hooks/useType'
import { amountValue, shortDate } from '../../../services/format'
import './ActiveDebts.css'

/** Debts the user has listed for transfer, each drawn as an IOU slip. */
export default function ActiveDebtsSection({ items, loading }: { items: Transaction[]; loading: boolean }) {
    const { BASE_URL } = useType()
    const debts = items.filter(t => t.type === 'Debt Transfer')

    return (
        <section aria-labelledby="debts-h">
            <div className="g-section-head">
                <h2 id="debts-h">Your debts</h2>
                {debts.length > 0 && <Link className="g-link" to={`${BASE_URL}/debt-transfer`}>List another</Link>}
            </div>

            {loading ? (
                <div className="debts-skel" aria-busy="true" />
            ) : debts.length === 0 ? (
                <div className="g-empty">
                    <h3>Nothing listed yet</h3>
                    <p>List a loan or bill you owe and add an incentive. Benefactors on the marketplace can then take it on for you.</p>
                    <Link className="g-btn g-btn--sm" to={`${BASE_URL}/debt-transfer`}>Transfer a debt</Link>
                </div>
            ) : (
                <ul className="debts">
                    {debts.map((d, i) => (
                        <li key={d._id ?? i} className="g-slip g-slip--outline g-slip--stack debt">
                            <div className="g-slip__body debt__body">
                                <span className="debt__source">{d.debtSource || 'Debt'}{d.purpose && d.purpose !== d.debtSource ? `, ${d.purpose}` : ''}</span>
                                <span className="g-figure debt__amount"><small>₦</small>{amountValue(d.amount).toLocaleString('en-NG')}</span>
                                <span className="debt__meta">Listed {shortDate(d.createdAt)}, to {d.recipient.toLowerCase() === 'marketplace' ? 'the marketplace' : d.recipient}</span>
                            </div>
                            <div className="g-slip__stub debt__stub">
                                <span className={`g-chip g-chip--${d.status.toLowerCase()}`}>{d.status}</span>
                                {d.incentive && (/Gbese coin/.test(d.incentive)
                                    ? <span className="debt__incentive"><span className="g-coin">G</span>{d.incentive.replace(/ Gbese coins?/, '')}</span>
                                    : <span className="debt__incentive">{d.incentive}</span>)}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}
