import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getOTP } from '../../../services/Auth'
import Button from '../../../components/common/button/Button'
import AuthLayout from '../../../components/auth/AuthLayout'
import { Logo } from '../../../components/icons/Icon'

const CODES = ['+234', '+233', '+254', '+27', '+44', '+1']

export default function SignUpPage() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [countryCode, setCountryCode] = useState('+234')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  function handleContinue(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (phoneNumber.replace(/\D/g, '').length < 10) {
      setError('Enter your full phone number, at least 10 digits.')
      return
    }

    setIsLoading(true)
    getOTP(phoneNumber)
      .then((res) => {
        setIsLoading(false)
        if (res.success) {
          navigate('/auth/signup/verify-otp', { state: { key: res.key, phone: `${countryCode} ${phoneNumber}` } })
        } else {
          setError(res.message)
        }
      })
      .catch((err) => {
        setIsLoading(false)
        setError(err.message)
      })
  }

  return (
    <AuthLayout>
      <form onSubmit={handleContinue} className="auth__form" noValidate>
        <header>
          <Logo className="auth__mobile-logo" />
          <h1>Create your account</h1>
          <p>Start with your phone number. We’ll text you a code to confirm it’s yours.</p>
        </header>

        <div className="g-field">
          <label htmlFor="phone">Phone number</label>
          <div className="signup-phone">
            <select aria-label="Country code" value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
              {CODES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="803 123 4567"
              value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
          </div>
        </div>

        {error && <p className="g-error" role="alert">{error}</p>}

        <Button className="g-btn g-btn--block" type="submit" isLoading={isLoading} disabled={isLoading}>
          Send code
        </Button>

        <p className="auth__alt">Already have an account? <Link to="/auth/login">Log in</Link></p>
      </form>

      <footer className="auth__legal">
        <a href="#">Privacy</a><a href="#">Terms</a>
      </footer>

    </AuthLayout>
  )
}
