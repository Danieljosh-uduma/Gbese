import { useState, useRef, useEffect, ChangeEvent, KeyboardEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { verifyOTP } from '../../../services/Auth'
import Button from '../../../components/common/button/Button'
import AuthLayout from '../../../components/auth/AuthLayout'
import { MOCK_ENABLED, DEMO_OTP } from '../../../mock'
import './otp.css'

const LENGTH = 5

export default function Otp() {
  const [otp, setOtp] = useState<string[]>(new Array(LENGTH).fill(''))
  const [timer, setTimer] = useState(120)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const state = useLocation().state as { key?: string; phone?: string } | null
  const navigate = useNavigate()

  useEffect(() => { inputRefs.current[0]?.focus() }, [])

  useEffect(() => {
    if (timer === 0) return
    const id = setInterval(() => setTimer(t => (t > 0 ? t - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [timer])

  if (!state?.key) return <Navigate to="/auth/signup" replace />
  const key = state.key

  function handleChange(element: HTMLInputElement, index: number) {
    const value = element.value.replace(/\D/g, '').slice(-1)
    if (!value) return
    const next = [...otp]
    next[index] = value
    setOtp(next)
    setError('')
    if (index < LENGTH - 1) inputRefs.current[index + 1]?.focus()
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>, index: number) {
    if (e.key === 'Backspace') {
      if (otp[index]) {
        const next = [...otp]; next[index] = ''; setOtp(next)
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus()
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < LENGTH - 1) inputRefs.current[index + 1]?.focus()
  }

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    e.preventDefault()
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH).split('')
    const next = [...otp]
    digits.forEach((d, i) => { next[i] = d })
    setOtp(next)
    inputRefs.current[Math.min(digits.length, LENGTH - 1)]?.focus()
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const code = otp.join('')
    if (code.length < LENGTH) { setError(`Enter all ${LENGTH} digits of the code.`); return }
    setIsLoading(true)
    setError('')
    verifyOTP(key, code)
      .then(res => {
        setIsLoading(false)
        if (res.success) navigate('/auth/signup/completeprofile', { state: { key: res.key } })
        else setError(res.message)
      })
      .catch(() => {
        setIsLoading(false)
        setError('That code is incorrect. Check the text message and try again.')
      })
  }

  function handleResend() {
    if (timer > 0) return
    setOtp(new Array(LENGTH).fill(''))
    setTimer(120)
    inputRefs.current[0]?.focus()
  }

  const mmss = `${Math.floor(timer / 60)}:${String(timer % 60).padStart(2, '0')}`

  return (
    <AuthLayout headline="One step closer." sub="We use your phone number to keep your account and every transfer tied to you.">
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        <Link to="/auth/signup" className="g-back"><ArrowLeft size={18} /> Change number</Link>
        <header>
          <h1>Enter the code</h1>
          <p>We sent a {LENGTH}-digit code to <strong>{state.phone ?? 'your phone'}</strong>.</p>
        </header>

        {MOCK_ENABLED && <p className="auth__demo"><span><strong>Demo mode.</strong> Your code is {DEMO_OTP}.</span></p>}

        <div className="otp" onPaste={handlePaste} role="group" aria-label="Verification code">
          {otp.map((value, i) => (
            <input key={i} type="text" inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={1} value={value} className={value ? 'filled' : ''} aria-label={`Digit ${i + 1}`}
              onChange={(e: ChangeEvent<HTMLInputElement>) => handleChange(e.target, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              ref={(el) => { inputRefs.current[i] = el }} />
          ))}
        </div>

        {error && <p className="g-error" role="alert">{error}</p>}

        <Button className="g-btn g-btn--block" type="submit" isLoading={isLoading} disabled={isLoading}>
          Verify number
        </Button>

        <p className="auth__alt">
          {timer > 0
            ? <>You can request a new code in <strong>{mmss}</strong></>
            : <>Didn’t get it? <button type="button" onClick={handleResend}>Send a new code</button></>}
        </p>
      </form>
    </AuthLayout>
  )
}
