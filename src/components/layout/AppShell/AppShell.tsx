import { ReactNode, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Sidebar from '../../Sidebar/Sidebar'
import Header from '../Header/Header'
import { useType } from '../../../hooks/useType'
import './AppShell.css'

/** Signed-in layout: sidebar, header and a content column. */
export default function AppShell({ children, wide }: { children: ReactNode; wide?: boolean }) {
    const { showSidebar, setShowSidebar } = useType()
    const { pathname } = useLocation()

    // close the mobile drawer whenever the route changes
    useEffect(() => { setShowSidebar(false) }, [pathname, setShowSidebar])

    return (
        <div className={`g-shell ${showSidebar ? 'g-shell--open' : ''}`}>
            <Sidebar />
            <div className="g-shell__scrim" onClick={() => setShowSidebar(false)} aria-hidden="true" />
            <div className="g-shell__main">
                <Header />
                <main className={`g-shell__content ${wide ? 'g-shell__content--wide' : ''}`}>{children}</main>
            </div>
        </div>
    )
}
