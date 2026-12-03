import { Link } from 'react-router-dom'
import { LucideIcon } from 'lucide-react'
import './QuickActions.css'

export type QuickAction = { to: string; label: string; icon: LucideIcon; primary?: boolean }

/** A compact row of the most common next steps. */
export default function QuickActions({ actions }: { actions: QuickAction[] }) {
    return (
        <nav className="quick" aria-label="Quick actions">
            {actions.map(({ to, label, icon: Icon, primary }) => (
                <Link key={label} to={to} className={`quick__item ${primary ? 'quick__item--primary' : ''}`}>
                    <Icon size={18} aria-hidden="true" />
                    {label}
                </Link>
            ))}
        </nav>
    )
}
