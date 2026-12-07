
import { Navigate, Outlet } from "react-router";
import {pb} from "../../pocketbase/pocketbase.ts";


export const PrivateRoute = () => {
    if (!pb.authStore.isValid) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};
