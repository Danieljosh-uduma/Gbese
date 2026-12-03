import { Outlet } from "react-router";
import AppShell from "../components/layout/AppShell/AppShell";

export default function DTRoute() {
    return (
        <AppShell>
            <Outlet />
        </AppShell>
    )
}
