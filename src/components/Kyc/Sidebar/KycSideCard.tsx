import { ShieldCheck, Clock } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { getInitials } from '../../../services/utils'
import { readKyc } from '../kyc'
import './KycSideCard.css'

/** Summary of who is being verified and where they are in the process. */
export default function KycSideCard() {
  const { user } = useAuth()
  const kyc = readKyc()
  const submitted = kyc.status === 'submitted'
  return (
    <aside className="kyc-card">
      <span className="g-avatar">{user?.fullname ? getInitials(user.fullname) : '?'}</span>
      <strong>{user?.fullname}</strong>
      <span className="kyc-card__acct">Account {user?.acctNumber}</span>
      <span className={`g-chip ${submitted ? 'g-chip--pending' : 'g-chip--scheduled'}`}>
        {submitted ? <><Clock size={12} /> In review</> : <><ShieldCheck size={12} /> Not verified</>}
      </span>
      <p>We check your details against your bank records. We never share your BVN with other users.</p>
    </aside>
  )
}
