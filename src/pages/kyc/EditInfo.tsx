import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, Fingerprint, ShieldCheck, Landmark, CreditCard, ChevronRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useType } from '../../hooks/useType'
import { userType } from '../../types/User'
import { readKyc } from '../../components/Kyc/kyc'
import './EditInfo.css'

export default function EditInfo() {
  const { user, login } = useAuth()
  const { BASE_URL } = useType()
  const [name, setName] = useState(user?.fullname ?? '')
  const [bio, setBio] = useState(() => localStorage.getItem('gbese-biometrics') === '1')
  const [toast, setToast] = useState('')
  const kyc = readKyc()

  function flash(msg: string) { setToast(msg); setTimeout(() => setToast(''), 2200) }

  function save(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    if (user) login({ ...user, fullname: name.trim() } as userType)
    flash('Changes saved')
  }

  function toggleBio() {
    localStorage.setItem('gbese-biometrics', bio ? '0' : '1')
    setBio(!bio)
    flash(bio ? 'Biometric login turned off' : 'Biometric login turned on')
  }

  const soon = () => flash('This setting isn’t available yet')

  return (
    <div className="settings">
      <header className="g-page-head">
        <h1>Account settings</h1>
        <p>Your details, security and linked accounts.</p>
      </header>

      <div className="settings-grid">
        <form className="g-panel settings-form" onSubmit={save}>
          <h2>Personal details</h2>
          <div className="g-field">
            <label htmlFor="name">Full name</label>
            <input id="name" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="g-field">
            <label htmlFor="acct">Account number</label>
            <input id="acct" value={user?.acctNumber ?? ''} readOnly disabled />
          </div>
          <div className="g-field">
            <label htmlFor="bvn">BVN</label>
            <input id="bvn" value={kyc.bvn ? `${kyc.bvn.slice(0, 3)}••••••${kyc.bvn.slice(-2)}` : 'Not added'} readOnly disabled />
            {!kyc.bvn && <span className="g-field__hint"><Link to={`${BASE_URL}/setting`}>Verify your identity</Link> to add it.</span>}
          </div>
          <div className="g-actions">
            <button className="g-btn" type="submit" disabled={name.trim() === user?.fullname}>Save changes</button>
          </div>
        </form>

        <div className="settings-side">
          <section>
            <h2>Security</h2>
            <ul className="settings-list">
              <li><button onClick={soon}><KeyRound size={20} /><span>Change password</span><ChevronRight size={18} /></button></li>
              <li>
                <label>
                  <Fingerprint size={20} /><span>Log in with fingerprint or face</span>
                  <input type="checkbox" role="switch" className="g-switch" checked={bio} onChange={toggleBio} />
                </label>
              </li>
              <li><button onClick={soon}><ShieldCheck size={20} /><span>Two-step verification</span><ChevronRight size={18} /></button></li>
            </ul>
          </section>
          <section>
            <h2>Linked accounts</h2>
            <ul className="settings-list">
              <li><button onClick={soon}><Landmark size={20} /><span>Bank accounts</span><ChevronRight size={18} /></button></li>
              <li><button onClick={soon}><CreditCard size={20} /><span>Cards</span><ChevronRight size={18} /></button></li>
            </ul>
          </section>
        </div>
      </div>
      {toast && <div className="g-toast" role="status">{toast}</div>}
    </div>
  )
}
