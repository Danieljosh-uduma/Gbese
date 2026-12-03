import { Navigate, Outlet } from "react-router-dom";
import { useType } from "../hooks/useType";

export default function BeneficiaryRoute() {
    const { userType } = useType()
    if (userType === 'beneficiary') return <Outlet />
    return userType ? <Navigate to='/dashboard/v2' replace /> : <Navigate to='/auth/login' replace />
}
