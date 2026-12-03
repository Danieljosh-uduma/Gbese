import { Navigate, Outlet } from "react-router-dom";
import { useType } from "../hooks/useType";

export default function BenefactorRoute() {
    const { userType } = useType()
    if (userType === 'benefactor') return <Outlet />
    return userType ? <Navigate to='/dashboard/v1' replace /> : <Navigate to='/auth/login' replace />
}
