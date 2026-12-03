import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from '../../../components/icons/Icon'
import './MobileIntro.css'

const slides = [
  { heading: 'List what you owe', text: 'Add a loan or bill, how much is left and when it’s due. Attach a statement so benefactors can trust it.' },
  { heading: 'Make it worth their while', text: 'Offer Gbese coins, a cash bonus or a percentage return. Better incentives get picked up faster.' },
  { heading: 'Someone takes it on', text: 'A benefactor pays the debt off. You both get a record of it, and your rating goes up.' },
]

export default function MobileIntroCarousel() {
  const [i, setI] = useState(0)
  const navigate = useNavigate()
  const last = i === slides.length - 1

  return (
    <div className="intro">
      <div className="intro__top">
        <Logo type="white" className="intro__logo" />
        <button className="intro__skip" onClick={() => navigate('/auth/signup')}>Skip</button>
      </div>

      <div className="intro__stage" aria-hidden="true">
        <div className={`g-slip intro__slip intro__slip--${i}`}>
          <div className="g-slip__body">
            <span className="intro__label">I owe</span>
            <span className="g-figure intro__amount"><small>₦</small>35,000</span>
            <span className="intro__label">FairMoney loan</span>
          </div>
          <div className="g-slip__stub">
            <span className="intro__label">Incentive</span>
            <span className="intro__coins">{i > 0 ? <><span className="g-coin">G</span> 15</> : '—'}</span>
          </div>
          {i === 2 && <span className="splash__stamp intro__stamp">Taken on</span>}
        </div>
      </div>

      <div className="intro__panel">
        <ol className="intro__dots" aria-label={`Step ${i + 1} of ${slides.length}`}>
          {slides.map((_, idx) => <li key={idx} className={idx === i ? 'on' : ''} />)}
        </ol>
        <h1>{slides[i].heading}</h1>
        <p>{slides[i].text}</p>
        <div className="intro__actions">
          {i > 0 && <button className="g-btn g-btn--ghost" onClick={() => setI(i - 1)}>Back</button>}
          <button className="g-btn" onClick={() => (last ? navigate('/auth/signup') : setI(i + 1))}>
            {last ? 'Create account' : 'Next'}
          </button>
        </div>
        <p className="intro__login">Have an account? <a href="/auth/login" onClick={(e) => { e.preventDefault(); navigate('/auth/login') }}>Log in</a></p>
      </div>
    </div>
  )
}
