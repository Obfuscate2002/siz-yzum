import { Navigate, Outlet } from "react-router";
import { pb } from "../../pocketbase/pocketbase";


interface RequireRoleProps {
    allowedRoles: string[];
}

export const RequireRole = ({ allowedRoles }: RequireRoleProps) => {
    const user = pb.authStore.model;

    if (!pb.authStore.isValid || !user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};