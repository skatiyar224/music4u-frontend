import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/context/AuthContext";

export default function RequireGuestOnlyHome({ children }) {
    const { isLoggedIn, loading } = useAuth();
    const location = useLocation();

    if (loading) return null;

    // guest allowed ONLY on "/"
    if (!isLoggedIn && location.pathname !== "/") {
        return <Navigate to="/login" replace />;
    }

    return children;
}
