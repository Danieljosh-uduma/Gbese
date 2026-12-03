import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import StepNavigation from '../../components/Kyc/Navbar/StepNavigation'
import StepIndicator from '../../components/Kyc/Navbar/StepIndicator'
import KycSideCard from '../../components/Kyc/Sidebar/KycSideCard'
import { readKyc, writeKyc } from '../../components/Kyc/kyc'
import { useType } from '../../hooks/useType'
import Button from '../../components/common/button/Button'

export default function ReviewAndSubmit2() {
  const [kyc, setKyc] = useState(readKyc())
  const [sending, setSending] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { BASE_URL } = useType()
  const bvnOk = /^\d{11}$/.test(kyc.bvn)
  const addressOk = kyc.address.trim().length >= 8 && !!kyc.proofName

  function submit() {
    if (!confirmed) return setError('Confirm your details are accurate to submit.')
    setError('')
    setSending(true)
    setTimeout(() => { writeKyc({ status: 'submitted' }); setKyc(readKyc()); setSending(false) }, 700)
  }

  if (kyc.status === 'submitted') {
    return (
      <>
        <StepNavigation />
        <div className="kyc-layout">
          <div className="kyc-main">
            <div className="g-empty">
              <h3>Your details are in review</h3>
              <p>We usually finish checking within one working day. We’ll notify you when your account is verified.</p>
              <Link className="g-btn g-btn--sm" to={`${BASE_URL}/`}>Back to dashboard</Link>
            </div>
          </div>
          <KycSideCard />
        </div>
      </>
    )
  }

  const Row = ({ ok, title, value, fix }: { ok: boolean; title: string; value: string; fix: string }) => (
    <div className="kyc-review-row">
      {ok ? <CheckCircle2 size={22} color="var(--secondary-200)" /> : <AlertCircle size={22} color="var(--error-text)" />}
      <div><strong>{title}</strong><span>{ok ? value : 'Missing'}</span></div>
      <Link className="g-link" to={fix}>{ok ? 'Edit' : 'Add'}</Link>
    </div>
  )

  return (
    <>
      <StepNavigation />
      <StepIndicator activeStep={2} />
      <div className="kyc-layout">
        <div className="kyc-main">
          <h2 style={{ fontSize: 'var(--step-2)' }}>Check and submit</h2>
          <div className="g-panel kyc-review">
            <Row ok={bvnOk} title="BVN" value={`${kyc.bvn.slice(0, 3)}••••••${kyc.bvn.slice(-2)}`} fix={`${BASE_URL}/setting`} />
            <Row ok={addressOk} title="Address" value={`${kyc.address}. Proof: ${kyc.proofName}`} fix={`${BASE_URL}/setting/verify-address`} />
          </div>
          <label className="g-check">
            <input type="checkbox" checked={confirmed} onChange={() => setConfirmed(c => !c)} />
            <span>These details are accurate. I understand false information can get my account restricted.</span>
          </label>
          {error && <p className="g-error" role="alert">{error}</p>}
          <div className="g-actions">
            <button className="g-btn g-btn--ghost" onClick={() => navigate(`${BASE_URL}/setting/verify-address`)}>Back</button>
            <Button onClick={submit} isLoading={sending} disabled={sending || !bvnOk || !addressOk}>Submit for review</Button>
          </div>
        </div>
        <KycSideCard />
      </div>
    </>
  )
}
