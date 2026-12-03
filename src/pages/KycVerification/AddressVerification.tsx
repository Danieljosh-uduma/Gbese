import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileUp, FileCheck2 } from 'lucide-react'
import StepNavigation from '../../components/Kyc/Navbar/StepNavigation'
import StepIndicator from '../../components/Kyc/Navbar/StepIndicator'
import KycSideCard from '../../components/Kyc/Sidebar/KycSideCard'
import { readKyc, writeKyc } from '../../components/Kyc/kyc'
import { useType } from '../../hooks/useType'

const MAX = 5 * 1024 * 1024

export default function AddressVerification() {
  const saved = readKyc()
  const [address, setAddress] = useState(saved.address)
  const [proofName, setProofName] = useState(saved.proofName)
  const [over, setOver] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { BASE_URL } = useType()

  function take(file?: File) {
    if (!file) return
    if (file.size > MAX) return setError('That file is over 5 MB. Upload a smaller photo or PDF.')
    setError('')
    setProofName(file.name)
  }

  function next(e: React.FormEvent) {
    e.preventDefault()
    if (address.trim().length < 8) return setError('Enter your full home address, including the street and city.')
    if (!proofName) return setError('Upload a utility bill, bank statement or government ID that shows this address.')
    writeKyc({ address, proofName })
    navigate(`${BASE_URL}/setting/review-details`)
  }

  return (
    <>
      <StepNavigation />
      <StepIndicator activeStep={1} />
      <div className="kyc-layout">
        <form className="kyc-main" onSubmit={next} noValidate>
          <h2 style={{ fontSize: 'var(--step-2)' }}>Home address</h2>
          <p style={{ color: 'var(--muted)' }}>Use the address on a recent bill or statement, from the last 3 months.</p>
          <div className="g-field">
            <label htmlFor="address">Address</label>
            <textarea id="address" rows={2} placeholder="12 Admiralty Way, Lekki Phase 1, Lagos" value={address} onChange={e => setAddress(e.target.value)} />
          </div>
          <div className="g-field">
            <span className="g-label">Proof of address</span>
            <div
              className={`kyc-drop ${over ? 'over' : ''} ${proofName ? 'has-file' : ''}`}
              role="button" tabIndex={0}
              onClick={() => fileRef.current?.click()}
              onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && fileRef.current?.click()}
              onDragOver={e => { e.preventDefault(); setOver(true) }}
              onDragLeave={() => setOver(false)}
              onDrop={e => { e.preventDefault(); setOver(false); take(e.dataTransfer.files?.[0]) }}>
              {proofName ? <FileCheck2 size={28} /> : <FileUp size={28} />}
              <strong>{proofName || 'Choose a file or drop it here'}</strong>
              <span>{proofName ? 'Click to replace' : 'PDF, JPG or PNG, up to 5 MB'}</span>
            </div>
            <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={e => take(e.target.files?.[0])} />
          </div>
          {error && <p className="g-error" role="alert">{error}</p>}
          <div className="g-actions">
            <button type="button" className="g-btn g-btn--ghost" onClick={() => navigate(`${BASE_URL}/setting`)}>Back</button>
            <button type="submit" className="g-btn">Continue</button>
          </div>
        </form>
        <KycSideCard />
      </div>
    </>
  )
}
