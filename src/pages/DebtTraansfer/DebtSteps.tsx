import { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import './DebtTransfer.css'

const STEPS = ['Source', 'Details', 'Incentive', 'Send']

/** Shared frame for the four debt-transfer steps. `step` is 1-based. */
export default function DebtSteps({ step, title, sub, children }: { step: number; title: string; sub: string; children: ReactNode }) {
    const navigate = useNavigate()
    return (
        <div className="dt">
            <button className="g-back" onClick={() => navigate(-1)}><ArrowLeft size={18} /> Back</button>
            <ol className="g-steps" aria-label={`Step ${step} of ${STEPS.length}`} style={{ marginTop: '1.25rem' }}>
                {STEPS.map((s, i) => (
                    <li key={s} className={i + 1 < step ? 'done' : i + 1 === step ? 'current' : ''} aria-current={i + 1 === step ? 'step' : undefined}>
                        <span className="n">{i + 1}</span><span className="label">{s}</span>
                    </li>
                ))}
            </ol>
            <header className="g-page-head">
                <h1>{title}</h1>
                <p>{sub}</p>
            </header>
            {children}
        </div>
    )
}
