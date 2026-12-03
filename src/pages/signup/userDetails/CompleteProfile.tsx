import React, { useState } from 'react'
import { Navigate, useNavigate, useLocation } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import Button from '../../../components/common/button/Button'
import AuthLayout from '../../../components/auth/AuthLayout'
import { createUser } from '../../../services/Auth'
import { validateEmail } from '../../../services/utils'

function CompleteProfile() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [gender, setGender] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const key = (useLocation().state as { key?: string } | null)?.key

  if (!key) return <Navigate to="/auth/signup" replace />

  function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!fullName.trim() || !email.trim() || !password.trim() || !dateOfBirth.trim()) {
      setError('Fill in your name, email, password and date of birth.')
      return
    }
    if (!validateEmail(email)) {
      setError('That email address doesn’t look right. Check it and try again.')
      return
    }
    if (password.length < 6) {
      setError('Use at least 6 characters for your password.')
      return
    }

    setIsLoading(true)
    createUser({ key: key!, fullName, email, password, dateOfBirth, gender })
      .then(res => {
        setIsLoading(false)
        if (res.success) navigate('/auth/signup/user-role', { state: { key: res.key } })
        else setError(res.message)
      })
      .catch(err => {
        setIsLoading(false)
        setError(err.message)
      })
  }

  return (
    <AuthLayout headline="Tell us who you are." sub="Benefactors see your name when they consider taking on a debt, so use the name on your bank account.">
      <form onSubmit={handleCreateAccount} className="auth__form" noValidate>
        <header>
          <h1>About you</h1>
          <p>Your phone number is verified. Now set up your profile.</p>
        </header>

        <div className="g-field">
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" autoComplete="name" placeholder="Ada Okafor" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>

        <div className="g-field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div className="g-field">
          <label htmlFor="password">Password</label>
          <div className="g-affix">
            <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password"
              placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="g-affix__btn" onClick={() => setShowPassword(s => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="profile-row">
          <div className="g-field">
            <label htmlFor="dob">Date of birth</label>
            <input id="dob" type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
          </div>
          <div className="g-field">
            <label htmlFor="gender">Gender <span className="g-field__hint">(optional)</span></label>
            <select id="gender" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {error && <p className="g-error" role="alert">{error}</p>}

        <Button className="g-btn g-btn--block" type="submit" isLoading={isLoading} disabled={isLoading}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}

export default CompleteProfile
