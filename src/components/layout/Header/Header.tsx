import { useEffect, useRef, useState } from 'react'
import { Bell, ChevronDown, Menu } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { useType } from '../../../hooks/useType'
import { getInitials } from '../../../services/utils'
import './Header.css'

function greeting() {
    const h = new Date().getHours()
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function Header() {
    const [open, setOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)
    const { user, logout } = useAuth()
    const { BASE_URL, setShowSidebar } = useType()
    const firstName = user?.fullname?.split(' ')[0] ?? ''

    useEffect(() => {
        if (!open) return
        const close = (e: MouseEvent | KeyboardEvent) => {
            if (e instanceof KeyboardEvent ? e.key === 'Escape' : !menuRef.current?.contains(e.target as Node)) setOpen(false)
        }
        document.addEventListener('mousedown', close)
        document.addEventListener('keydown', close)
        return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close) }
    }, [open])

    return (
        <header className="topbar">
            <button className="g-icon-btn topbar__menu" onClick={() => setShowSidebar(prev => !prev)} aria-label="Open menu">
                <Menu size={22} />
            </button>

            <p className="topbar__greeting">
                {greeting()}, <strong>{firstName}</strong>
            </p>

            <div className="topbar__actions">
                <span className="topbar__coins" title="Gbese coins">
                    <span className="g-coin">G</span>
                    <strong>{user?.coins ?? 0}</strong>
                    <span className="topbar__coins-label">coins</span>
                </span>

                <button className="g-icon-btn" aria-label="Notifications">
                    <Bell size={20} />
                </button>

                <div className="topbar__profile" ref={menuRef}>
                    <button className="topbar__avatar-btn" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-haspopup="menu">
                        <span className="g-avatar">{user?.fullname ? getInitials(user.fullname) : '?'}</span>
                        <ChevronDown size={16} />
                    </button>
                    {open && (
                        <div className="topbar__menu-list" role="menu">
                            <div className="topbar__menu-who">
                                <strong>{user?.fullname}</strong>
                                <span>{user?.type === 'benefactor' ? 'Benefactor' : 'Beneficiary'} account</span>
                                <span>No. {user?.acctNumber}</span>
                            </div>
                            <Link role="menuitem" to={`${BASE_URL}/profile`} onClick={() => setOpen(false)}>Profile</Link>
                            <Link role="menuitem" to={`${BASE_URL}/setting/edit-profile`} onClick={() => setOpen(false)}>Account settings</Link>
                            <Link role="menuitem" to={`${BASE_URL}/setting`} onClick={() => setOpen(false)}>Verify identity</Link>
                            <button role="menuitem" className="danger" onClick={logout}>Sign out</button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}
