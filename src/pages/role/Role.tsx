import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { HandCoins, HeartHandshake } from 'lucide-react'
import { chooseRole } from '../../services/Auth'
import Button from '../../components/common/button/Button'
import AuthLayout from '../../components/auth/AuthLayout'
import { useAuth } from '../../hooks/useAuth'
import { filterDetail } from '../../services/utils'
import './Role.css'

type Role = 'beneficiary' | 'benefactor'

const ROLES: { id: Role; title: string; body: string; icon: typeof HandCoins }[] = [
    {
        id: 'beneficiary',
        title: 'I need help with a debt',
        body: 'List loans and bills you owe, add an incentive, and let a benefactor take them on.',
        icon: HandCoins,
    },
    {
        id: 'benefactor',
        title: 'I want to help pay debts',
        body: 'Browse listed debts, pay off the ones you choose, and earn coins or a return for it.',
        icon: HeartHandshake,
    },
]

export default function Role() {
    const [role, setRole] = useState<Role | ''>('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const key = (useLocation().state as { key?: string } | null)?.key
    const navigate = useNavigate()
    const { login } = useAuth()

    if (!key) return <Navigate to="/auth/signup" replace />

    function submitRole() {
        setError('')
        if (!role) { setError('Choose how you’ll use Gbese to continue.'); return }
        setIsLoading(true)
        chooseRole(key!, role)
            .then(res => {
                setIsLoading(false)
                if (res.success) {
                    login(filterDetail(res))
                    navigate(role === 'benefactor' ? '/dashboard/v2' : '/dashboard/v1')
                } else {
                    setError(res.message ?? 'We couldn’t save your choice. Try again.')
                }
            })
            .catch(err => { setIsLoading(false); setError(err.message) })
    }

    return (
        <AuthLayout headline="Two sides of the same slip." sub="Every debt on Gbese has someone who owes it and someone who takes it on. You can be either.">
            <div className="auth__form">
                <header>
                    <h1>How will you use Gbese?</h1>
                    <p>You can’t change this later, so pick the one that fits you now.</p>
                </header>

                <div className="g-options" role="radiogroup" aria-label="Account type">
                    {ROLES.map(({ id, title, body, icon: Icon }) => (
                        <button key={id} type="button" role="radio" aria-checked={role === id} aria-pressed={role === id}
                            className="g-option role-option" onClick={() => setRole(id)}>
                            <span className="g-option__icon"><Icon size={22} /></span>
                            <span>
                                <span className="g-option__title">{title}</span>
                                <span className="g-option__sub">{body}</span>
                            </span>
                        </button>
                    ))}
                </div>

                {error && <p className="g-error" role="alert">{error}</p>}

                <Button className="g-btn g-btn--block" onClick={submitRole} isLoading={isLoading} disabled={isLoading}>
                    Continue
                </Button>
            </div>
        </AuthLayout>
    )
}
