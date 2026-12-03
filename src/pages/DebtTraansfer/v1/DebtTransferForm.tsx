import React, { useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Camera, Paperclip, FileCheck2 } from 'lucide-react'
import { useType } from '../../../hooks/useType'
import { useAuth } from '../../../hooks/useAuth'
import DebtSteps from '../DebtSteps'

export default function DebtTransferForm() {
  const navigate = useNavigate()
  const { BASE_URL } = useType()
  const { user } = useAuth()
  const state = useLocation().state as { bankCode?: string; bankName?: string } | null
  const fileRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | undefined>()
  const [error, setError] = useState('')
  const [v, setV] = useState({ amount: '', debtSource: '', accountNumber: '', dueDate: '', interestRate: '', description: '' })

  if (!state?.bankCode) return <Navigate to={`${BASE_URL}/debt-transfer`} replace />

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const limit = user?.creditLimit ?? 0

  function handleContinue(e: React.FormEvent) {
    e.preventDefault()
    const amount = Number(v.amount)
    if (!amount) return setError('Enter how much you owe.')
    if (limit && amount > limit) return setError(`Your credit limit is ₦${limit.toLocaleString('en-NG')}. List a smaller amount.`)
    if (!v.debtSource) return setError('Choose what kind of debt this is.')
    if (!v.accountNumber.trim()) return setError('Enter the account or reference number for this debt.')
    if (!v.dueDate) return setError('Enter the date this debt is due.')
    if (!file) return setError('Attach a bill or statement so benefactors can check the debt is real.')
    setError('')
    navigate(`${BASE_URL}/debt-transfer/incentives`, {
      state: { formData: { bankCode: state!.bankCode, bankName: state!.bankName, statementFile: file, ...v, interestRate: v.interestRate || '0' } },
    })
  }

  return (
    <DebtSteps step={2} title="About the debt" sub={`Your debt with ${state.bankName}. Benefactors see these details before they take it on.`}>
      <form className="dt-form" onSubmit={handleContinue} noValidate>
        <div className="dt-row">
          <div className="g-field">
            <label htmlFor="amount">Amount owed</label>
            <div className="g-affix g-affix--prefix">
              <span className="g-affix__prefix">₦</span>
              <input id="amount" name="amount" inputMode="numeric" placeholder="0" value={v.amount}
                onChange={e => setV(p => ({ ...p, amount: e.target.value.replace(/\D/g, '') }))} />
            </div>
            {limit > 0 && <span className="g-field__hint">Up to ₦{limit.toLocaleString('en-NG')}</span>}
          </div>
          <div className="g-field">
            <label htmlFor="debtSource">Type of debt</label>
            <select id="debtSource" name="debtSource" value={v.debtSource} onChange={set}>
              <option value="">Choose one</option>
              <option value="Loan">Loan</option>
              <option value="Credit card">Credit card</option>
              <option value="Utility bill">Utility bill</option>
              <option value="School fees">School fees</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="g-field">
          <label htmlFor="accountNumber">Account or reference number</label>
          <input id="accountNumber" name="accountNumber" placeholder="As shown on your statement" value={v.accountNumber} onChange={set} />
        </div>

        <div className="dt-row">
          <div className="g-field">
            <label htmlFor="dueDate">Due date</label>
            <input id="dueDate" name="dueDate" type="date" value={v.dueDate} onChange={set} />
          </div>
          <div className="g-field">
            <label htmlFor="interestRate">Interest rate <span className="g-field__hint">(optional)</span></label>
            <div className="g-affix">
              <input id="interestRate" name="interestRate" inputMode="decimal" placeholder="0" value={v.interestRate} onChange={set} />
              <span className="g-affix__btn" aria-hidden="true">%</span>
            </div>
          </div>
        </div>

        <div className="g-field">
          <span className="g-label">Bill or statement</span>
          <div className={`dt-upload ${file ? 'has-file' : ''}`}>
            {file ? <FileCheck2 size={24} color="var(--secondary-200)" /> : <Paperclip size={22} color="var(--muted)" />}
            <span className="dt-upload__name">
              {file ? file.name : 'No file attached'}
              <span>{file ? `${(file.size / 1024).toFixed(0)} KB` : 'PDF, JPG or PNG, up to 5 MB'}</span>
            </span>
            <button type="button" className="g-btn g-btn--ghost g-btn--sm" onClick={() => cameraRef.current?.click()}><Camera size={16} /> Take photo</button>
            <button type="button" className="g-btn g-btn--ghost g-btn--sm" onClick={() => fileRef.current?.click()}>{file ? 'Replace' : 'Choose file'}</button>
          </div>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} />
          <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={e => e.target.files?.[0] && setFile(e.target.files[0])} />
        </div>

        <div className="g-field">
          <label htmlFor="description">What’s it for? <span className="g-field__hint">(optional)</span></label>
          <textarea id="description" name="description" rows={3} placeholder="A sentence or two helps benefactors decide" value={v.description} onChange={set} />
        </div>

        {error && <p className="g-error" role="alert">{error}</p>}

        <div className="g-actions">
          <button type="button" className="g-btn g-btn--ghost" onClick={() => navigate(`${BASE_URL}/`)}>Cancel</button>
          <button type="submit" className="g-btn">Continue</button>
        </div>
      </form>
    </DebtSteps>
  )
}
