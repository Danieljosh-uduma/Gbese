import { ArrowDownLeft, ArrowUpRight, Repeat } from 'lucide-react'
import { Transaction } from '../../../hooks/useAccount'
import { MONEY_IN, naira, amountValue, shortDate } from '../../../services/format'
import './TxList.css'

export function txTitle(t: Transaction) {
    switch (t.type) {
        case 'Fund Account': return 'Added money'
        case 'Received': return `From ${t.recipient}`
        case 'Send Money': return `To ${t.recipient}`
        case 'Debt Transfer': return `Debt listed${t.debtSource ? `: ${t.debtSource}` : ''}`
        case 'Debt Payment': return `Paid ${t.recipient}’s debt`
        default: return t.type
    }
}

export function TxIcon({ t }: { t: Transaction }) {
    const kind = t.type === 'Debt Transfer' || t.type === 'Debt Payment' ? 'debt' : MONEY_IN.includes(t.type) ? 'in' : 'out'
    const Icon = kind === 'debt' ? Repeat : kind === 'in' ? ArrowDownLeft : ArrowUpRight
    return <span className={`tx-icon tx-icon--${kind}`}><Icon size={18} aria-hidden="true" /></span>
}

export function TxAmount({ t }: { t: Transaction }) {
    const isIn = MONEY_IN.includes(t.type)
    return <span className={`tx-amount ${isIn ? 'tx-amount--in' : ''}`}>{isIn ? '+' : t.type === 'Debt Transfer' ? '' : '−'}{naira(amountValue(t.amount))}</span>
}

type Props = { items: Transaction[]; onSelect?: (t: Transaction) => void }

export default function TxList({ items, onSelect }: Props) {
    return (
        <ul className="tx-list">
            {items.map((t, i) => (
                <li key={t._id ?? i}>
                    <button className="tx-row" onClick={() => onSelect?.(t)} disabled={!onSelect}>
                        <TxIcon t={t} />
                        <span className="tx-row__main">
                            <span className="tx-row__title">{txTitle(t)}</span>
                            <span className="tx-row__date">{shortDate(t.createdAt)}</span>
                        </span>
                        <span className="tx-row__end">
                            <TxAmount t={t} />
                            {t.status.toLowerCase() !== 'complete' && <span className={`g-chip g-chip--${t.status.toLowerCase()}`}>{t.status}</span>}
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    )
}
