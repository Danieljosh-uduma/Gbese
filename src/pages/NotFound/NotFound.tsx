import { Link } from "react-router-dom";
import { useType } from "../../hooks/useType";
import { useAuth } from "../../hooks/useAuth";
import "./NotFound.css";

export default function NotFound() {
    const { BASE_URL } = useType()
    const { user } = useAuth()
    const home = user ? `${user.type === 'benefactor' ? '/dashboard/v2' : '/dashboard/v1'}/` : '/auth/login'

    return (
        <main className="nf">
            <div className="g-slip g-slip--outline nf__slip">
                <div className="g-slip__body">
                    <span className="nf__label">Page not found</span>
                    <span className="g-figure nf__code">404</span>
                </div>
                <div className="g-slip__stub"><span className="nf__label">Owed to</span><strong>nobody</strong></div>
            </div>
            <h1>This page doesn’t exist</h1>
            <p>The link may be old, or the page may have moved.</p>
            <Link className="g-btn" to={BASE_URL && BASE_URL !== '/' ? `${BASE_URL}/` : home}>{user ? 'Go to dashboard' : 'Go to log in'}</Link>
        </main>
    )
}
