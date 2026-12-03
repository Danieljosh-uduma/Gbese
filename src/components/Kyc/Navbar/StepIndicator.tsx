import { Link } from 'react-router-dom'
import { useType } from '../../../hooks/useType'

const STEPS = [
  { label: 'BVN', path: '/setting' },
  { label: 'Address', path: '/setting/verify-address' },
  { label: 'Review', path: '/setting/review-details' },
]

export default function StepIndicator({ activeStep }: { activeStep: number }) {
  const { BASE_URL } = useType()
  return (
    <ol className="g-steps" aria-label={`Step ${activeStep + 1} of ${STEPS.length}`}>
      {STEPS.map((s, i) => (
        <li key={s.label} className={i < activeStep ? 'done' : i === activeStep ? 'current' : ''} aria-current={i === activeStep ? 'step' : undefined}>
          {i < activeStep
            ? <Link to={`${BASE_URL}${s.path}`} style={{ display: 'contents', color: 'inherit' }}><span className="n">{i + 1}</span><span className="label">{s.label}</span></Link>
            : <><span className="n">{i + 1}</span><span className="label">{s.label}</span></>}
        </li>
      ))}
    </ol>
  )
}
