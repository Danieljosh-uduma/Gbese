import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StepNavigation from '../../components/Kyc/Navbar/StepNavigation'
import StepIndicator from '../../components/Kyc/Navbar/StepIndicator'
import KycSideCard from '../../components/Kyc/Sidebar/KycSideCard'
import { readKyc, writeKyc } from '../../components/Kyc/kyc'
import { useType } from '../../hooks/useType'

export default function BvnVerification() {
  const [bvn, setBvn] = useState(readKyc().bvn)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { BASE_URL } = useType()

  function next(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\d{11}$/.test(bvn)) return setError('Your BVN is 11 digits. Dial *565*0# on your registered line to get it.')
    writeKyc({ bvn })
    navigate(`${BASE_URL}/setting/verify-address`)
  }

  return (
    <>
      <StepNavigation />
      <StepIndicator activeStep={0} />
      <div className="kyc-layout">
        <form className="kyc-main" onSubmit={next} noValidate>
          <h2 style={{ fontSize: 'var(--step-2)' }}>Bank Verification Number</h2>
          <p style={{ color: 'var(--muted)' }}>Your BVN links your bank accounts to you. We use it to confirm your name and date of birth.</p>
          <div className="g-field">
            <label htmlFor="bvn">BVN</label>
            <input id="bvn" inputMode="numeric" maxLength={11} placeholder="11 digits" autoComplete="off"
              value={bvn} onChange={e => setBvn(e.target.value.replace(/\D/g, ''))} />
            <span className="g-field__hint">Don’t know it? Dial *565*0# from the phone number linked to your bank.</span>
          </div>
          <div className="g-note">
            <strong>Why we ask</strong>
            <ul>
              <li>To confirm you are who you say you are</li>
              <li>To meet Central Bank of Nigeria rules</li>
              <li>To keep transfers between users safe</li>
            </ul>
          </div>
          {error && <p className="g-error" role="alert">{error}</p>}
          <div className="g-actions">
            <button type="button" className="g-btn g-btn--ghost" onClick={() => navigate(`${BASE_URL}/`)}>Do this later</button>
            <button type="submit" className="g-btn">Continue</button>
          </div>
        </form>
        <KycSideCard />
      </div>
    </>
  )
}
