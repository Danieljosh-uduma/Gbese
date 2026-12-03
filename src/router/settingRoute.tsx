import { Outlet } from "react-router-dom";
import AppShell from "../components/layout/AppShell/AppShell";

export default function SettingRoute() {
    return (
        <AppShell>
            <Outlet />
        </AppShell>
    )
}
