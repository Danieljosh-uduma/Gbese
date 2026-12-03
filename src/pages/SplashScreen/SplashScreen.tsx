import { Logo } from '../../components/icons/Icon'
import './SplashScreen.css'

/**
 * One orchestrated moment: an IOU slip slides in, its stub is stamped with a
 * coin, and the slip is passed on. Runs once in the 4s the splash is shown.
 */
export default function SplashScreen() {
    return (
        <main className="splash" aria-label="Loading Gbese">
            <Logo type="white" className="splash__logo" />

            <div className="splash__stage" aria-hidden="true">
                <div className="g-slip splash__slip">
                    <div className="g-slip__body">
                        <span className="splash__label">I owe</span>
                        <span className="g-figure splash__amount"><small>₦</small>35,000</span>
                        <span className="splash__meta">FairMoney loan, due 30 Dec</span>
                    </div>
                    <div className="g-slip__stub">
                        <span className="splash__label">Incentive</span>
                        <span className="splash__coins"><span className="g-coin">G</span> 15</span>
                    </div>
                    <span className="splash__stamp">Taken on</span>
                </div>
            </div>

            <div className="splash__words">
                <h1 className="splash__title">Gbese</h1>
                <p className="splash__tagline">Pass your debt on. Pay it forward.</p>
            </div>
        </main>
    )
}
