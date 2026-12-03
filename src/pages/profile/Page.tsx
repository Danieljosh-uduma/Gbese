import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Star, Zap, Repeat2, Users, BadgeCheck, Crown } from 'lucide-react'
import AppShell from '../../components/layout/AppShell/AppShell'
import { getProfileStat, getProfileStatForUser } from '../../services/marketplace'
import { useAuth } from '../../hooks/useAuth'
import { getInitials } from '../../services/utils'
import { Stat } from '../../types/helpers'
import '../Dashboard/dashboard.css'
import './profile.css'

const BADGES = [
  { name: 'First transfer', icon: BadgeCheck, earned: (s: Stat) => s.debtTransfers >= 1, how: 'Complete one debt transfer' },
  { name: 'Fast reply', icon: Zap, earned: (s: Stat) => s.responseTime > 0 && s.responseTime <= 3, how: 'Reply within 3 hours on average' },
  { name: 'Regular', icon: Repeat2, earned: (s: Stat) => s.repeatCase >= 1, how: 'Work with the same person twice' },
  { name: 'Community', icon: Users, earned: (s: Stat) => s.helped >= 10, how: 'Help 10 people' },
  { name: 'Spotless', icon: Crown, earned: (s: Stat) => s.successRate >= 95, how: 'Keep a 95% success rate' },
]

export default function ProfilePage() {
  const [stat, setStat] = useState<Stat | null>(null)
  const [error, setError] = useState('')
  const { user, logout } = useAuth()
  const state = useLocation().state as { id?: string; name?: string } | null
  const otherId = state?.id && state.id !== user?._id ? state.id : undefined
  const name = otherId ? state!.name! : user?.fullname ?? ''
  const role = otherId ? 'Benefactor' : user?.type === 'benefactor' ? 'Benefactor' : 'Beneficiary'

  useEffect(() => {
    setStat(null)
    const req = otherId ? getProfileStatForUser(user?.token, otherId) : getProfileStat(user?.token)
    req.then(res => {
      if (res.success) setStat(res.data)
      else if (res.status === 401) logout()
    }).catch(err => setError(err.message))
  }, [otherId, user?.token, logout])

  const rating = stat ? Math.round((stat.successRate / 20) * 2) / 2 : 0

  return (
    <AppShell>
      <header className="pf-head">
        <span className="g-avatar pf-avatar">{name ? getInitials(name) : '?'}</span>
        <div className="pf-who">
          <h1>{name}</h1>
          <p>
            {role}
            {!otherId && user?.acctNumber && <>, account {user.acctNumber}</>}
          </p>
          {stat && stat.debtTransfers > 0 && (
            <p className="pf-rating" aria-label={`Rated ${rating} out of 5`}>
              {[1, 2, 3, 4, 5].map(i => <Star key={i} size={18} className={i <= rating ? 'on' : i - 0.5 === rating ? 'half' : ''} />)}
              <span>{rating.toFixed(1)}</span>
            </p>
          )}
        </div>
      </header>

      {error ? <p className="g-error">{error}</p> : !stat ? <div className="debts-skel" style={{ height: 120 }} aria-busy="true" /> : (
        <>
          <dl className="dash-stats pf-stats">
            <div><dt>Debt transfers</dt><dd>{stat.debtTransfers}</dd></div>
            <div><dt>People helped</dt><dd>{stat.helped}</dd></div>
            <div><dt>Success rate</dt><dd>{stat.successRate}%</dd></div>
            <div><dt>Average reply</dt><dd>{stat.responseTime ? `${stat.responseTime}h` : '—'}</dd></div>
            <div><dt>Repeat cases</dt><dd>{stat.repeatCase}</dd></div>
          </dl>

          <section aria-labelledby="badges-h" style={{ marginTop: '2.5rem' }}>
            <div className="g-section-head">
              <h2 id="badges-h">Badges</h2>
              <p>{BADGES.filter(b => b.earned(stat)).length} of {BADGES.length} earned</p>
            </div>
            <ul className="pf-badges">
              {BADGES.map(({ name, icon: Icon, earned, how }) => {
                const got = earned(stat)
                return (
                  <li key={name} className={got ? 'got' : ''}>
                    <span className="pf-badge-icon"><Icon size={22} /></span>
                    <strong>{name}</strong>
                    <span>{got ? 'Earned' : how}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}
    </AppShell>
  )
}
