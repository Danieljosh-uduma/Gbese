import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useType } from '../../../hooks/useType'
import { useAuth } from '../../../hooks/useAuth'
import { getBankList } from '../../../services/debtTransfer'
import { Bank } from '../../../types/helpers'
import { Search } from 'lucide-react'
import DebtSteps from '../DebtSteps'

export default function DebtSourceStep() {
  const navigate = useNavigate()
  const { BASE_URL } = useType()
  const { user, logout } = useAuth()
  const [banks, setBanks] = useState<Bank[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<Bank | null>(null)

  useEffect(() => {
    getBankList(user?.token)
      .then(res => {
        if (res.success) setBanks(res.data)
        else if (res.status === 401) logout()
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [user?.token, logout])

  const shown = useMemo(() => banks.filter(b => b.name.toLowerCase().includes(query.trim().toLowerCase())), [banks, query])

  return (
    <DebtSteps step={1} title="Who do you owe?" sub="Pick the lender, bank or biller this debt is with.">
      <div className="dt-form">
        <label className="g-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search lenders</span>
          <input type="search" placeholder="Search banks, lenders and billers" value={query} onChange={e => setQuery(e.target.value)} />
        </label>

        {loading ? <div className="debts-skel" style={{ height: 200 }} aria-busy="true" />
          : error ? <p className="g-error">{error}</p>
          : shown.length === 0 ? <p className="g-field__hint">No lender matches “{query}”.</p>
          : (
            <div className="dt-banks" role="radiogroup" aria-label="Lender">
              {shown.map(b => (
                <button key={b.code} type="button" role="radio" aria-checked={picked?.code === b.code} aria-pressed={picked?.code === b.code}
                  className="dt-bank" onClick={() => setPicked(b)}>
                  <span className="g-avatar">{b.name.slice(0, 2).toUpperCase()}</span>{b.name}
                </button>
              ))}
            </div>
          )}

        <div className="g-actions">
          <button className="g-btn g-btn--ghost" onClick={() => navigate(`${BASE_URL}/`)}>Cancel</button>
          <button className="g-btn" disabled={!picked}
            onClick={() => navigate(`${BASE_URL}/debt-transfer/form`, { state: { bankCode: picked!.code, bankName: picked!.name } })}>
            {picked ? `Continue with ${picked.name}` : 'Continue'}
          </button>
        </div>
      </div>
    </DebtSteps>
  )
}
