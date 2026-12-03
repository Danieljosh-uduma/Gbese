import { ReactNode, useState } from 'react'
import { Copy, Eye, EyeOff, Check } from 'lucide-react'
import { useAuth } from '../../../hooks/useAuth'
import { naira } from '../../../services/format'
import './BalanceCard.css'

/** The account balance drawn as the brand IOU slip; the stub carries `stub`. */
export default function BalanceCard({ stub }: { stub: ReactNode }) {
    const [show, setShow] = useState(() => localStorage.getItem('gbese-hide-balance') !== '1')
    const [copied, setCopied] = useState(false)
    const { user } = useAuth()

    function toggle() {
        localStorage.setItem('gbese-hide-balance', show ? '1' : '0')
        setShow(!show)
    }

    function copy() {
        navigator.clipboard?.writeText(user?.acctNumber ?? '')
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
    }

    return (
        <section className="g-slip g-slip--brand g-slip--stack balance" aria-label="Your balance">
            <div className="g-slip__body balance__body">
                <div className="balance__label">
                    Available balance
                    <button className="balance__eye" onClick={toggle} aria-label={show ? 'Hide balance' : 'Show balance'}>
                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>
                <p className="g-figure balance__amount">
                    {show ? <><small>₦</small>{(user?.balance ?? 0).toLocaleString('en-NG')}</> : naira(0, { hide: true })}
                </p>
                <button className="balance__acct" onClick={copy}>
                    Account {user?.acctNumber}
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
                </button>
            </div>
            <div className="g-slip__stub balance__stub">{stub}</div>
        </section>
    )
}
