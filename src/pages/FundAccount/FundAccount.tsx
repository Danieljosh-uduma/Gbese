import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, CreditCard, Hash } from 'lucide-react'
import AppShell from '../../components/layout/AppShell/AppShell'
import AmountModal from './Modal'
import './FundAccount.css'

const OPTIONS = [
  { id: 'bank', title: 'Bank transfer', sub: 'Send to your Gbese account number from any bank app.', fee: 'Free', time: 'Instant', icon: Building2 },
  { id: 'card', title: 'Debit card', sub: 'Pay with a Visa, Mastercard or Verve card.', fee: '1.5%', time: 'About 3 min', icon: CreditCard },
  { id: 'ussd', title: 'USSD', sub: 'Dial your bank’s code. No internet needed.', fee: '₦10', time: 'Instant', icon: Hash },
]

export default function FundAccount() {
  const [selected, setSelected] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const navigate = useNavigate()
  const method = OPTIONS.find(o => o.id === selected)

  return (
    <AppShell>
      <div className="fund">
        <header className="g-page-head">
          <h1>Add money</h1>
          <p>Choose how you want to top up your Gbese balance.</p>
        </header>

        <div className="g-options" role="radiogroup" aria-label="Funding method">
          {OPTIONS.map(({ id, title, sub, fee, time, icon: Icon }) => (
            <button key={id} role="radio" aria-checked={selected === id} aria-pressed={selected === id}
              className="g-option" onClick={() => setSelected(id)}>
              <span className="g-option__icon"><Icon size={20} /></span>
              <span>
                <span className="g-option__title">{title}</span>
                <span className="g-option__sub">{sub}</span>
              </span>
              <span className="g-option__meta">
                <strong>{fee}</strong>{time}
              </span>
            </button>
          ))}
        </div>

        <div className="g-actions" style={{ marginTop: '2rem' }}>
          <button className="g-btn g-btn--ghost" onClick={() => navigate(-1)}>Back</button>
          <button className="g-btn" disabled={!selected} onClick={() => setShowModal(true)}>Continue</button>
        </div>
      </div>

      {showModal && method && <AmountModal method={method.title} onClose={() => setShowModal(false)} />}
    </AppShell>
  )
}
