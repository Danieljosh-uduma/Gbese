import { useState } from 'react'
import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import { sendMoneyInternal } from '../../services/debtTransfer'
import { useAuth } from '../../hooks/useAuth'
import { useType } from '../../hooks/useType'
import { userType } from '../../types/User'
import Button from '../../components/common/button/Button'
import { MOCK_ENABLED } from '../../mock'
import './SendMoneyPage.css'

type Receipt = { to: string; date: string; amount: string; reference: string; fee: string; total: string }

const DEMO_RECIPIENTS = [
    { name: 'Ada Okafor', acct: '2034567810' },
    { name: 'Tunde Bakare', acct: '2045678921' },
]

export default function SendMoney() {
    const [mode, setMode] = useState<'gbese' | 'bank'>('gbese')
    const [accountNumber, setAccountNumber] = useState('')
    const [amount, setAmount] = useState('')
    const [note, setNote] = useState('')
    const [error, setError] = useState('')
    const [reviewing, setReviewing] = useState(false)
    const [sending, setSending] = useState(false)
    const [receipt, setReceipt] = useState<Receipt | null>(null)
    const { user, login, logout } = useAuth()
    const { BASE_URL } = useType()

    const value = Number(amount) || 0
    const balance = user?.balance ?? 0

    function review(e: React.FormEvent) {
        e.preventDefault()
        if (!/^\d{10}$/.test(accountNumber)) return setError('Enter the 10-digit Gbese account number.')
        if (accountNumber === user?.acctNumber) return setError('That’s your own account number.')
        if (value <= 0) return setError('Enter an amount to send.')
        if (value > balance) return setError(`You have ₦${balance.toLocaleString('en-NG')} available. Enter a smaller amount or add money first.`)
        setError('')
        setReviewing(true)
    }

    function confirm() {
        setSending(true)
        sendMoneyInternal(user?.token, accountNumber, String(value), note)
            .then(res => {
                if (res.status === 401) return logout()
                if (!res.success) throw new Error(res.message)
                if (user) login({ ...user, balance: balance - value } as userType)
                setReceipt(res.data)
                setReviewing(false)
            })
            .catch(err => { setReviewing(false); setError(err.message) })
            .finally(() => setSending(false))
    }

    function reset() {
        setReceipt(null); setAccountNumber(''); setAmount(''); setNote(''); setError('')
    }

    if (receipt) {
        return (
            <div className="send">
                <div className="g-panel send-receipt">
                    <div className="send-receipt__body">
                        <p className="send-receipt__label">Sent to {receipt.to}</p>
                        <p className="g-figure send-receipt__amount"><small>₦</small>{receipt.amount}</p>
                        <dl className="g-rows">
                            <div><dt>Reference</dt><dd>{receipt.reference}</dd></div>
                            <div><dt>Date</dt><dd>{receipt.date}</dd></div>
                            <div><dt>Fee</dt><dd>{receipt.fee}</dd></div>
                            <div className="total"><dt>Total</dt><dd>{receipt.total}</dd></div>
                        </dl>
                    </div>
                </div>
                <div className="g-actions g-actions--split" style={{ marginTop: '1.5rem' }}>
                    <Link className="g-btn g-btn--ghost" to={`${BASE_URL}/`}>Done</Link>
                    <button className="g-btn" onClick={reset}>Send more money</button>
                </div>
            </div>
        )
    }

    return (
        <div className="send">
            <header className="g-page-head">
                <h1>Send money</h1>
                <p>Available: <strong>₦{balance.toLocaleString('en-NG')}</strong></p>
            </header>

            <div className="g-segment" role="group" aria-label="Send to" style={{ marginBottom: '1.5rem' }}>
                <button aria-pressed={mode === 'gbese'} onClick={() => setMode('gbese')}>Gbese account</button>
                <button aria-pressed={mode === 'bank'} onClick={() => setMode('bank')}>Other bank</button>
            </div>

            {mode === 'bank' ? (
                <div className="g-empty">
                    <h3>Bank transfers are coming soon</h3>
                    <p>For now you can send money to anyone with a Gbese account, free and instantly.</p>
                    <button className="g-btn g-btn--sm" onClick={() => setMode('gbese')}>Send to a Gbese account</button>
                </div>
            ) : (
                <form className="send-form" onSubmit={review} noValidate>
                    <div className="g-field">
                        <label htmlFor="acct">Recipient’s account number</label>
                        <input id="acct" inputMode="numeric" maxLength={10} placeholder="10 digits"
                            value={accountNumber} onChange={e => setAccountNumber(e.target.value.replace(/\D/g, ''))} />
                        {MOCK_ENABLED && (
                            <span className="g-field__hint">
                                Demo accounts:{' '}
                                {DEMO_RECIPIENTS.filter(r => r.acct !== user?.acctNumber).map(r => (
                                    <button type="button" key={r.acct} className="send-demo" onClick={() => setAccountNumber(r.acct)}>
                                        {r.name} ({r.acct})
                                    </button>
                                ))}
                            </span>
                        )}
                    </div>

                    <div className="g-field">
                        <label htmlFor="amt">Amount</label>
                        <div className="g-affix g-affix--prefix">
                            <span className="g-affix__prefix">₦</span>
                            <input id="amt" inputMode="numeric" placeholder="0" value={amount}
                                onChange={e => setAmount(e.target.value.replace(/\D/g, ''))} />
                        </div>
                    </div>

                    <div className="g-field">
                        <label htmlFor="note">Note <span className="g-field__hint">(optional)</span></label>
                        <input id="note" maxLength={80} placeholder="What’s it for?" value={note} onChange={e => setNote(e.target.value)} />
                    </div>

                    {error && <p className="g-error" role="alert">{error}</p>}

                    <button className="g-btn g-btn--block" type="submit">Review transfer</button>
                </form>
            )}

            {reviewing && (
                <div className="g-modal" role="dialog" aria-modal="true" aria-labelledby="rev-h">
                    <div className="g-modal__dialog">
                        <div className="g-modal__head">
                            <div>
                                <h2 id="rev-h">Check the details</h2>
                                <p>Money sent to a Gbese account arrives instantly and can’t be reversed.</p>
                            </div>
                            <button className="g-icon-btn" onClick={() => setReviewing(false)} aria-label="Close"><X size={20} /></button>
                        </div>
                        <dl className="g-rows">
                            <div><dt>To account</dt><dd>{accountNumber}</dd></div>
                            {note && <div><dt>Note</dt><dd>{note}</dd></div>}
                            <div><dt>Amount</dt><dd>₦{value.toLocaleString('en-NG')}</dd></div>
                            <div><dt>Fee</dt><dd>₦0</dd></div>
                            <div className="total"><dt>Total</dt><dd>₦{value.toLocaleString('en-NG')}</dd></div>
                        </dl>
                        <div className="g-actions">
                            <button className="g-btn g-btn--ghost" onClick={() => setReviewing(false)}>Edit</button>
                            <Button onClick={confirm} isLoading={sending} disabled={sending}>Send ₦{value.toLocaleString('en-NG')}</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
