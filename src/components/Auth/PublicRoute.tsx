
import { Navigate, Outlet } from "react-router";
import {pb} from "../../pocketbase/pocketbase.ts";


export const PublicRoute = () => {
    if (pb.authStore.isValid) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
};
