import { ReactNode } from "react"
import { Link } from "react-router-dom"

type ButtonProp = {
    children: ReactNode
    url?: string
    type?: 'button' | 'submit' | 'reset'
    className?: string
    disabled?: boolean
    isLoading?: boolean
    onClick?: () => void
}

export default function Button({ children, url, onClick, type, className = 'g-btn', disabled, isLoading }: ButtonProp) {
    const cls = `${className} ${isLoading ? 'loading' : ''}`.trim()
    const content = <>{isLoading && <span className="spinner" aria-hidden="true" />}{isLoading ? <span className="sr-only">Loading</span> : null}{children}</>

    if (url) {
        return <Link to={`/${url}`} className={cls} onClick={onClick}>{content}</Link>
    }
    return (
        <button className={cls} type={type} onClick={onClick} disabled={disabled} aria-busy={isLoading || undefined}>
            {content}
        </button>
    )
}
