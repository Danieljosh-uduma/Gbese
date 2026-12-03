import { ReactNode, useCallback, useMemo, useState } from "react";
import { AuthContext } from "../../hooks/useAuth";
import { userType } from "../../types/User";
import { getUser } from "../../services/utils";


export default function AuthProvider({children}: {children: ReactNode}) {
    const [user, setUser] = useState<userType | null>(getUser())

    const login = useCallback((detail: userType) => {
        localStorage.setItem('userDetails', JSON.stringify(detail))
        setUser(detail)
    }, [])

    // Only clear the session; other app data in localStorage (e.g. the mock API) stays.
    const logout = useCallback(() => {
        localStorage.removeItem('userDetails')
        setUser(null)
    }, [])

    const value = useMemo(() => ({ user, login, logout }), [user, login, logout])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}
