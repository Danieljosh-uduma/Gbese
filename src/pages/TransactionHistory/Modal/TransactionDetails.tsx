import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Transaction } from '../../../hooks/useAccount'
import { TxAmount, txTitle } from '../../../components/layout/TxList/TxList'
import { parseApiDate } from '../../../services/format'

export default function TransactionDetails({ transaction: t, onClose }: { transaction: Transaction; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const when = parseApiDate(t.createdAt)
  const rows: [string, string | undefined][] = [
    ['Type', t.type],
    [t.type === 'Received' ? 'From' : 'To', t.recipient],
    ['Reference', t.transferId],
    ['Debt source', t.debtSource],
    ['Purpose', t.purpose],
    ['Incentive', t.incentive],
    ['Date', when ? when.toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : t.createdAt],
  ]

  return (
    <div className="g-modal" role="dialog" aria-modal="true" aria-labelledby="tx-h" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="g-modal__dialog">
        <div className="g-modal__head">
          <div>
            <h2 id="tx-h">{txTitle(t)}</h2>
            <p><span className={`g-chip g-chip--${t.status.toLowerCase()}`}>{t.status}</span></p>
          </div>
          <button className="g-icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        <p className="g-figure" style={{ fontSize: '3rem' }}><TxAmount t={t} /></p>
        <dl className="g-rows">
          {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {t.note && <p className="g-note"><strong>Note: </strong>{t.note}</p>}
      </div>
    </div>
  )
}
