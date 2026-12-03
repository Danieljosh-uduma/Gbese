import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { fundAccount } from '../../services/debtTransfer'
import { useAuth } from '../../hooks/useAuth'
import { useType } from '../../hooks/useType'
import { userType } from '../../types/User'
import Button from '../../components/common/button/Button'

const QUICK = [5000, 10000, 20000, 50000]

export default function AmountModal({ method, onClose }: { method: string; onClose: () => void }) {
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<number | null>(null)
  const { user, login, logout } = useAuth()
  const { BASE_URL } = useType()
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = Number(amount)
    if (!value || value < 100) { setError('Enter at least ₦100.'); return }
    setError('')
    setLoading(true)
    fundAccount(user?.token, String(value))
      .then(res => {
        if (res.status === 401) return logout()
        if (!res.success) return setError(res.message ?? 'We couldn’t start the top-up. Try again.')
        if (typeof res.data === 'string') {
          // Real API: hosted checkout page
          window.open(res.data, '_blank', 'noopener,noreferrer')
          onClose()
        } else {
          // Mock API: credited instantly
          if (user) login({ ...user, balance: res.data.balance } as userType)
          setDone(value)
        }
      })
      .catch(() => setError('We couldn’t start the top-up. Check your connection and try again.'))
      .finally(() => setLoading(false))
  }

  return (
    <div className="g-modal" role="dialog" aria-modal="true" aria-labelledby="fund-h" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="g-modal__dialog">
        <div className="g-modal__head">
          <div>
            <h2 id="fund-h">{done ? 'Money added' : 'How much?'}</h2>
            <p>{done ? 'Your balance is updated.' : `Paying by ${method.toLowerCase()}.`}</p>
          </div>
          <button className="g-icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>

        {done ? (
          <div className="fund-done">
            <span className="g-figure">+₦{done.toLocaleString('en-NG')}</span>
            <p>New balance: <strong>₦{(user?.balance ?? 0).toLocaleString('en-NG')}</strong></p>
            <div className="g-actions" style={{ width: '100%' }}>
              <button className="g-btn g-btn--ghost" onClick={onClose}>Add more</button>
              <button className="g-btn" onClick={() => navigate(`${BASE_URL}/`)}>Go to dashboard</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="g-field" style={{ gap: '1rem' }} noValidate>
            <div className="g-field">
              <label htmlFor="fund-amount">Amount</label>
              <div className="g-affix g-affix--prefix">
                <span className="g-affix__prefix">₦</span>
                <input id="fund-amount" inputMode="numeric" placeholder="0" autoFocus
                  value={amount} onChange={e => setAmount(e.target.value.replace(/\D/g, ''))} />
              </div>
            </div>
            <div className="fund-quick">
              {QUICK.map(q => <button type="button" key={q} onClick={() => setAmount(String(q))}>₦{q.toLocaleString('en-NG')}</button>)}
            </div>
            {error && <p className="g-error" role="alert">{error}</p>}
            <div className="g-actions">
              <button type="button" className="g-btn g-btn--ghost" onClick={onClose}>Cancel</button>
              <Button type="submit" isLoading={loading} disabled={loading || !amount}>
                {amount ? `Add ₦${Number(amount).toLocaleString('en-NG')}` : 'Add money'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
