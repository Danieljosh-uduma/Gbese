import { LayoutGrid, Repeat, Send, Wallet, ClipboardList, Store, User, ShieldCheck, LogOut, X } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import LOGO from '../../assets/images/icons/Logo-text.png'
import { useType } from '../../hooks/useType'
import { useAuth } from '../../hooks/useAuth'
import './Sidebar.css'

function Sidebar() {
    const { BASE_URL, setShowSidebar } = useType()
    const { logout } = useAuth()

    const items = [
        { to: '', label: 'Dashboard', icon: LayoutGrid, end: true },
        { to: '/debt-transfer', label: 'Transfer debt', icon: Repeat },
        { to: '/marketplace', label: 'Marketplace', icon: Store },
        { to: '/send-money', label: 'Send money', icon: Send },
        { to: '/fund-account', label: 'Fund account', icon: Wallet },
        { to: '/history', label: 'Transactions', icon: ClipboardList },
        { to: '/profile', label: 'Profile', icon: User },
    ]

    return (
        <aside className="sidebar" aria-label="Main navigation">
            <div className="sidebar__top">
                <Link to={`${BASE_URL}/`} className="sidebar__logo">
                    <img src={LOGO} alt="Gbese home" />
                </Link>
                <button className="g-icon-btn sidebar__close" onClick={() => setShowSidebar(false)} aria-label="Close menu">
                    <X size={20} />
                </button>
            </div>

            <nav className="sidebar__nav">
                {items.map(({ to, label, icon: Icon, end }) => (
                    <NavLink key={label} to={`${BASE_URL}${to}`} end={end}
                        className={({ isActive }) => `sidebar__item ${isActive ? 'is-active' : ''}`}>
                        <Icon size={19} strokeWidth={2} aria-hidden="true" />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar__foot">
                <NavLink to={`${BASE_URL}/setting`} className={({ isActive }) => `sidebar__item ${isActive ? 'is-active' : ''}`}>
                    <ShieldCheck size={19} aria-hidden="true" />
                    <span>Verify identity</span>
                </NavLink>
                <button className="sidebar__item" onClick={logout}>
                    <LogOut size={19} aria-hidden="true" />
                    <span>Sign out</span>
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
