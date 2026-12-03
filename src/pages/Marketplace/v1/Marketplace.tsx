import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutGrid, List, Search } from 'lucide-react'
import AppShell from '../../../components/layout/AppShell/AppShell'
import { benefactorList } from '../../../services/marketplace'
import { useAuth } from '../../../hooks/useAuth'
import { useType } from '../../../hooks/useType'
import { benefactorListProp } from '../../../types/helpers'
import { getInitials } from '../../../services/utils'
import './Marketplace.css'

type Sort = 'helped' | 'successRate' | 'responseTime'

export default function Marketplace() {
  const [benefactors, setBenefactors] = useState<benefactorListProp[]>([])
  const [view, setView] = useState<'grid' | 'list'>('list')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>('helped')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const { user, logout } = useAuth()
  const { BASE_URL } = useType()
  const navigate = useNavigate()
  const token = user?.token

  useEffect(() => {
    setLoading(true)
    setError('')
    benefactorList(token)
      .then(res => {
        if (res.success) setBenefactors(res.data)
        else if (res.status === 401) logout()
        else setError('We couldn’t load benefactors.')
      })
      .catch(() => setError('We couldn’t load benefactors. Check your connection and try again.'))
      .finally(() => setLoading(false))
  }, [token, logout, attempt])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return benefactors
      .filter(b => !q || b.user.fullName.toLowerCase().includes(q))
      .sort((a, b) => sort === 'responseTime' ? a.responseTime - b.responseTime : b[sort] - a[sort])
  }, [benefactors, query, sort])

  const openProfile = (b: benefactorListProp) =>
    navigate(`${BASE_URL}/profile`, { state: { id: b.user._id, name: b.user.fullName } })

  return (
    <AppShell wide>
      <header className="g-page-head">
        <h1>Marketplace</h1>
        <p>{user?.type === 'benefactor'
          ? 'Other benefactors on Gbese and how they’ve helped so far.'
          : 'Benefactors who take on debts. Debts you list on the marketplace are visible to all of them.'}</p>
      </header>

      <div className="mk-tools">
        <label className="g-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Search benefactors</span>
          <input type="search" placeholder="Search by name" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <label className="mk-sort">
          <span>Sort by</span>
          <select value={sort} onChange={e => setSort(e.target.value as Sort)}>
            <option value="helped">Most people helped</option>
            <option value="successRate">Highest success rate</option>
            <option value="responseTime">Fastest to reply</option>
          </select>
        </label>
        <div className="g-segment" role="group" aria-label="Layout">
          <button aria-pressed={view === 'list'} onClick={() => setView('list')} aria-label="List view"><List size={18} /></button>
          <button aria-pressed={view === 'grid'} onClick={() => setView('grid')} aria-label="Grid view"><LayoutGrid size={18} /></button>
        </div>
      </div>

      {loading ? (
        <div className="debts-skel" style={{ height: 240 }} aria-busy="true" />
      ) : error ? (
        <div className="g-empty">
          <h3>Benefactors didn’t load</h3>
          <p>{error}</p>
          <button className="g-btn g-btn--sm" onClick={() => setAttempt(a => a + 1)}>Try again</button>
        </div>
      ) : shown.length === 0 ? (
        <div className="g-empty">
          <h3>{query ? `No one named “${query}”` : 'No benefactors yet'}</h3>
          <p>{query ? 'Check the spelling or clear the search to see everyone.' : 'Check back soon. New benefactors join every week.'}</p>
          {query && <button className="g-btn g-btn--sm g-btn--ghost" onClick={() => setQuery('')}>Clear search</button>}
        </div>
      ) : (
        <ul className={`mk-${view}`}>
          {shown.map(b => (
            <li key={b._id} className="mk-person">
              <span className="g-avatar mk-person__avatar">{getInitials(b.user.fullName)}</span>
              <div className="mk-person__name">
                <strong>{b.user.fullName}</strong>
                <span>{b.helped === 0 ? 'New to Gbese' : b.repeatCase > 0 ? `${b.repeatCase} repeat ${b.repeatCase === 1 ? 'case' : 'cases'}` : 'Benefactor'}</span>
              </div>
              <dl className="mk-person__stats">
                <div><dt>Helped</dt><dd>{b.helped}</dd></div>
                <div><dt>Success</dt><dd>{b.successRate}%</dd></div>
                <div><dt>Replies in</dt><dd>~{b.responseTime}h</dd></div>
              </dl>
              <button className="g-btn g-btn--ghost g-btn--sm mk-person__cta" onClick={() => openProfile(b)}>View profile</button>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}
