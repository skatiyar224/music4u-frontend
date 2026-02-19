import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/context/AuthContext";

export default function RedirectIfAuth({ children }) {
    const { isLoggedIn, loading } = useAuth();
    const location = useLocation();

    if (loading) return null;

    if (isLoggedIn) {
        const to = location.state?.from?.pathname || "/";
        return <Navigate to={to} replace />;
    }

    return children;
}
