import { ReactNode, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Banknote, Percent } from 'lucide-react'
import { useType } from '../../../hooks/useType'
import { useAuth } from '../../../hooks/useAuth'
import DebtSteps from '../DebtSteps'

type Offer = 'gbese' | 'cash' | 'percentage'

export default function DebtTransferStep3() {
  const navigate = useNavigate()
  const { BASE_URL } = useType()
  const { user } = useAuth()
  const formData = (useLocation().state as { formData?: Record<string, unknown> } | null)?.formData
  const [offer, setOffer] = useState<Offer>('gbese')
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  if (!formData) return <Navigate to={`${BASE_URL}/debt-transfer`} replace />

  const coins = user?.coins ?? 0
  const debt = Number(formData.amount) || 0
  const suggested = { gbese: Math.max(5, Math.round(debt / 2500)), cash: Math.round(debt * 0.05), percentage: 5 }[offer]

  function handleContinue() {
    const n = Number(value)
    if (!n || n <= 0) return setError('Enter the incentive you want to offer.')
    if (offer === 'gbese' && n > coins) return setError(`You have ${coins} coins. Offer ${coins} or fewer.`)
    if (offer === 'percentage' && n > 50) return setError('Offer 50% or less.')
    setError('')
    const incentives = offer === 'gbese' ? String(n) : offer === 'cash' ? `₦${n.toLocaleString('en-NG')} cash` : `${n}% return`
    navigate(`${BASE_URL}/debt-transfer/payment-method`, { state: { response: { ...formData, incentives, incentiveType: offer } } })
  }

  const options: { id: Offer; title: string; sub: string; icon: ReactNode }[] = [
    { id: 'gbese', title: 'Gbese coins', sub: `From your balance of ${coins} coins`, icon: <span className="g-coin" style={{ fontSize: '1.3rem' }}>G</span> },
    { id: 'cash', title: 'Cash bonus', sub: 'A one-off payment when the debt is cleared', icon: <Banknote size={20} /> },
    { id: 'percentage', title: 'Percentage return', sub: 'A share of the debt on top of repayment', icon: <Percent size={20} /> },
  ]

  return (
    <DebtSteps step={3} title="Make it worth their while" sub="Benefactors pick debts with better incentives first. You can offer one kind.">
      <div className="dt-form">
        <div className="g-options" role="radiogroup" aria-label="Incentive type">
          {options.map(o => (
            <button key={o.id} type="button" role="radio" aria-checked={offer === o.id} aria-pressed={offer === o.id}
              className="g-option" onClick={() => { setOffer(o.id); setValue(''); setError('') }}>
              <span className="g-option__icon" style={o.id === 'gbese' ? { background: 'var(--gold-tint)' } : undefined}>{o.icon}</span>
              <span><span className="g-option__title">{o.title}</span><span className="g-option__sub">{o.sub}</span></span>
            </button>
          ))}
        </div>

        <div className="g-field">
          <label htmlFor="incentive">{offer === 'gbese' ? 'Coins to offer' : offer === 'cash' ? 'Cash bonus' : 'Return'}</label>
          <div className={`g-affix ${offer === 'cash' ? 'g-affix--prefix' : ''}`}>
            {offer === 'cash' && <span className="g-affix__prefix">₦</span>}
            <input id="incentive" inputMode="decimal" placeholder={String(suggested)} value={value}
              onChange={e => setValue(e.target.value.replace(/[^\d.]/g, ''))} />
            {offer !== 'cash' && <span className="g-affix__btn" aria-hidden="true">{offer === 'gbese' ? 'coins' : '%'}</span>}
          </div>
          <span className="g-field__hint">
            Most debts this size get picked up with about {offer === 'cash' ? `₦${suggested.toLocaleString('en-NG')}` : offer === 'gbese' ? `${suggested} coins` : `${suggested}%`}.{' '}
            <button type="button" className="g-link" onClick={() => setValue(String(suggested))}>Use this</button>
          </span>
        </div>

        {error && <p className="g-error" role="alert">{error}</p>}

        <div className="g-actions">
          <button className="g-btn g-btn--ghost" onClick={() => navigate(-1)}>Back</button>
          <button className="g-btn" onClick={handleContinue}>Continue</button>
        </div>
      </div>
    </DebtSteps>
  )
}
