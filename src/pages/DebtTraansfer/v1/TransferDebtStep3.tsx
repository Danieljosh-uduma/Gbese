import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Store, UserRound, Link2, Check, Copy } from 'lucide-react'
import { uploadDetail } from '../../../services/debtTransfer'
import { benefactorList } from '../../../services/marketplace'
import { useAuth } from '../../../hooks/useAuth'
import { useType } from '../../../hooks/useType'
import { benefactorListProp } from '../../../types/helpers'
import { BankDetails } from '../../../types/debtTransfer'
import { userType } from '../../../types/User'
import Button from '../../../components/common/button/Button'
import DebtSteps from '../DebtSteps'

type Method = 'marketplace' | 'specific' | 'sharedLink'
type Draft = Omit<BankDetails, 'method' | 'selectedUser'> & { incentiveType?: string }

const METHODS: { id: Method; title: string; sub: string; icon: typeof Store }[] = [
  { id: 'marketplace', title: 'List on the marketplace', sub: 'Every benefactor can see it. Usually the fastest.', icon: Store },
  { id: 'specific', title: 'Send to someone you choose', sub: 'Only the benefactor you pick sees it.', icon: UserRound },
  { id: 'sharedLink', title: 'Share a payment link', sub: 'Send it to friends or family on WhatsApp or SMS.', icon: Link2 },
]

export default function TransferDebtStep3() {
  const navigate = useNavigate()
  const { BASE_URL } = useType()
  const { user, login, logout } = useAuth()
  const draft = (useLocation().state as { response?: Draft } | null)?.response
  const [method, setMethod] = useState<Method>('marketplace')
  const [people, setPeople] = useState<benefactorListProp[] | null>(null)
  const [receiver, setReceiver] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ _id: string; amount: string; link: string } | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (method !== 'specific' || people) return
    benefactorList(user?.token)
      .then(res => { if (res.success) setPeople(res.data); else if (res.status === 401) logout() })
      .catch(err => setError(err.message))
  }, [method, people, user?.token, logout])

  if (!draft) return <Navigate to={`${BASE_URL}/debt-transfer`} replace />

  const coinIncentive = draft.incentiveType === 'gbese'
  const incentiveLabel = coinIncentive ? `${draft.incentives} coins` : draft.incentives

  function submit() {
    if (method === 'specific' && !receiver) return setError('Choose who to send this debt to.')
    if (!agreed) return setError('Confirm you agree to the terms to submit.')
    setError('')
    setLoading(true)
    uploadDetail(user?.token, { ...draft!, method, selectedUser: receiver } as BankDetails)
      .then(res => {
        if (res.status === 401) return logout()
        if (!res.success) throw new Error(res.message)
        setResult({ _id: res.data._id, amount: res.data.amount, link: res.data.paymentLink })
        if (user && coinIncentive) login({ ...user, coins: Math.max(0, user.coins - Number(draft!.incentives)) } as userType)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }

  function copy() {
    navigator.clipboard?.writeText(result?.link ?? '')
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <DebtSteps step={4} title="Check it and send it" sub="This is how your debt will look to benefactors.">
      <div className="g-slip g-slip--outline g-slip--stack dt-preview">
        <div className="g-slip__body">
          <span className="dt-preview__src">{draft.bankName}, {draft.debtSource.toLowerCase()}</span>
          <span className="g-figure dt-preview__amount"><small>₦</small>{Number(draft.amount).toLocaleString('en-NG')}</span>
          <span className="dt-preview__meta">
            Due {new Date(draft.dueDate).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}
            {Number(draft.interestRate) > 0 && `, ${draft.interestRate}% interest`}. Ref {draft.accountNumber}.
          </span>
          {draft.description && <span className="dt-preview__meta">“{draft.description}”</span>}
        </div>
        <div className="g-slip__stub">
          <span className="dt-preview__label">Incentive</span>
          <span className="dt-preview__incentive">{coinIncentive && <span className="g-coin">G</span>}{incentiveLabel}</span>
        </div>
      </div>

      <div className="dt-form">
        <h2 style={{ fontSize: 'var(--step-1)' }}>Who should see it?</h2>
        <div className="g-options" role="radiogroup" aria-label="Transfer method">
          {METHODS.map(({ id, title, sub, icon: Icon }) => (
            <button key={id} type="button" role="radio" aria-checked={method === id} aria-pressed={method === id}
              className="g-option" onClick={() => { setMethod(id); setError('') }}>
              <span className="g-option__icon"><Icon size={20} /></span>
              <span><span className="g-option__title">{title}</span><span className="g-option__sub">{sub}</span></span>
            </button>
          ))}
        </div>

        {method === 'specific' && (
          <div className="g-field">
            <label htmlFor="receiver">Benefactor</label>
            <select id="receiver" value={receiver} onChange={e => setReceiver(e.target.value)} disabled={!people}>
              <option value="">{people ? 'Choose a benefactor' : 'Loading benefactors…'}</option>
              {people?.map(p => <option key={p.user._id} value={p.user._id}>{p.user.fullName}, helped {p.helped}</option>)}
            </select>
          </div>
        )}

        <p className="g-note">
          <strong>Before you submit.</strong> You’re authorising Gbese to arrange for another user to take on this debt.
          You stay responsible for it until a benefactor accepts it.
        </p>

        <label className="g-check">
          <input type="checkbox" checked={agreed} onChange={() => setAgreed(a => !a)} />
          <span>I’ve read and agree to Gbese’s <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.</span>
        </label>

        {error && <p className="g-error" role="alert">{error}</p>}

        <div className="g-actions">
          <button className="g-btn g-btn--ghost" onClick={() => navigate(-1)}>Back</button>
          <Button onClick={submit} isLoading={loading} disabled={loading}>Submit debt</Button>
        </div>
      </div>

      {result && (
        <div className="g-modal" role="dialog" aria-modal="true" aria-labelledby="done-h">
          <div className="g-modal__dialog dt-success">
            <div className="g-modal__head">
              <div>
                <h2 id="done-h">Your debt is listed</h2>
                <p>
                  {method === 'marketplace' && 'Benefactors on the marketplace can see it now. Most reply within 48 hours.'}
                  {method === 'specific' && 'We’ve sent it to the benefactor you chose. You’ll get a notification when they reply.'}
                  {method === 'sharedLink' && 'Share the link below. Anyone with it can pay the debt.'}
                </p>
              </div>
            </div>
            <dl className="g-rows">
              <div><dt>Reference</dt><dd className="dt-success__ref">{result._id}</dd></div>
              <div><dt>Amount</dt><dd>₦{Number(result.amount).toLocaleString('en-NG')}</dd></div>
              <div><dt>Incentive</dt><dd>{incentiveLabel}</dd></div>
            </dl>
            {method === 'sharedLink' && result.link && (
              <div className="dt-link">
                <input readOnly value={result.link} aria-label="Payment link" onFocus={e => e.target.select()} />
                <button className="g-btn g-btn--sm" onClick={copy}>{copied ? <><Check size={16} /> Copied</> : <><Copy size={16} /> Copy</>}</button>
              </div>
            )}
            <div className="g-actions">
              <Link className="g-btn g-btn--ghost" to={`${BASE_URL}/marketplace`}>See benefactors</Link>
              <Link className="g-btn" to={`${BASE_URL}/`}>Back to dashboard</Link>
            </div>
          </div>
        </div>
      )}
    </DebtSteps>
  )
}
