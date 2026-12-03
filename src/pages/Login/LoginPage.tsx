import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import Button from '../../components/common/button/Button'
import AuthLayout from '../../components/auth/AuthLayout'
import { Logo } from '../../components/icons/Icon'
import { loginUser } from '../../services/Auth'
import { filterDetail, validateEmail } from '../../services/utils'
import { useAuth } from '../../hooks/useAuth'
import { MOCK_ENABLED, DEMO_PASSWORD } from '../../mock'

const DEMO_ACCOUNTS = [
  { email: 'ada@gbese.test', label: 'Ada, beneficiary' },
  { email: 'tunde@gbese.test', label: 'Tunde, benefactor' },
]

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()

  function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (email.trim() === '' || password.trim() === '') {
      setError('Enter your email and password to log in.')
      return
    }
    if (!validateEmail(email)) {
      setError('That email address doesn’t look right. Check it and try again.')
      return
    }

    setIsLoading(true)
    loginUser(email, password)
      .then((res) => {
        setIsLoading(false)
        if (res.success) {
          const user = filterDetail(res)
          login(user)
          navigate(user.type === 'benefactor' ? '/dashboard/v2' : '/dashboard/v1')
        } else {
          setError('Email or password is incorrect.')
        }
      })
      .catch((err) => {
        setIsLoading(false)
        setError(err.message)
      })
  }

  return (
    <AuthLayout>
      <form onSubmit={handleLogin} className="auth__form" noValidate>
        <header>
          <Logo className="auth__mobile-logo" />
          <h1>Log in</h1>
          <p>Welcome back. Pick up where you left off.</p>
        </header>

        {MOCK_ENABLED && (
          <div className="auth__demo">
            <span><strong>Demo mode.</strong> Use a test account (password {DEMO_PASSWORD}):</span>
            <div className="auth__demo-accounts">
              {DEMO_ACCOUNTS.map(a => (
                <button type="button" key={a.email} onClick={() => { setEmail(a.email); setPassword(DEMO_PASSWORD); setError('') }}>
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="g-field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="g-field">
          <label htmlFor="password">Password</label>
          <div className="g-affix">
            <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
              placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="g-affix__btn" onClick={() => setShowPassword(s => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && <p className="g-error" role="alert">{error}</p>}

        <Button className="g-btn g-btn--block" type="submit" isLoading={isLoading} disabled={isLoading}>
          Log in
        </Button>

        <p className="auth__alt">New to Gbese? <Link to="/auth/signup">Create an account</Link></p>
      </form>

      <footer className="auth__legal">
        <a href="#">Privacy</a><a href="#">Terms</a>
      </footer>
    </AuthLayout>
  )
}

export default LoginPage
