import { ReactNode } from 'react'
import { Logo } from '../icons/Icon'
import './AuthLayout.css'

type Props = {
    children: ReactNode
    headline?: string
    sub?: string
}

/** Two-column auth screen. Left: a stack of IOU slips being passed along. */
export default function AuthLayout({
    children,
    headline = 'Your debt doesn’t have to be yours alone.',
    sub = 'List what you owe, add an incentive, and a benefactor can take it on. Benefactors earn coins and returns for every debt they clear.',
}: Props) {
    return (
        <div className="auth">
            <aside className="auth__brand" aria-hidden="true">
                <Logo type="white" className="auth__logo" />

                <div className="auth__slips">
                    <div className="g-slip auth__slip auth__slip--back">
                        <div className="g-slip__body"><span>Carbon loan</span><b className="g-figure"><small>₦</small>12,000</b></div>
                        <div className="g-slip__stub"><span>Taken by</span><b>Ngozi E.</b></div>
                    </div>
                    <div className="g-slip auth__slip auth__slip--mid">
                        <div className="g-slip__body"><span>IKEDC bill</span><b className="g-figure"><small>₦</small>8,450</b></div>
                        <div className="g-slip__stub"><span>Incentive</span><b><span className="g-coin">G</span> 10</b></div>
                    </div>
                    <div className="g-slip auth__slip auth__slip--front">
                        <div className="g-slip__body"><span>FairMoney loan</span><b className="g-figure"><small>₦</small>35,000</b></div>
                        <div className="g-slip__stub"><span>Incentive</span><b><span className="g-coin">G</span> 15</b></div>
                    </div>
                </div>

                <div className="auth__copy">
                    <h2>{headline}</h2>
                    <p>{sub}</p>
                </div>
            </aside>

            <main className="auth__main">
                {children}
            </main>
        </div>
    )
}
