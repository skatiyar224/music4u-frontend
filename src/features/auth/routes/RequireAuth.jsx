import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/features/auth/context/AuthContext";
import { me, clearAuth } from "@/features/auth/lib/auth";
import { useEffect, useState } from "react";
import SpotifyLoader from "@/ui/SpotifyLoader";

export default function RequireAuth({ children }) {
    const { isLoggedIn, loading } = useAuth();
    const location = useLocation();
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        if (!isLoggedIn) {
            setChecked(true);
            return;
        }

        // 🔐 silent token verify (background)
        me()
            .catch(() => {
                clearAuth();
            })
            .finally(() => setChecked(true));
    }, [isLoggedIn]);

    if (loading || !checked) {
        return (
            <div className="absolute inset-0 grid place-items-center">
                <div className="flex items-center gap-3">
                    <SpotifyLoader size={28} barWidth={4} gap={6} />
                    <div className="text-white/70 text-sm">Checking Session…</div>
                </div>
            </div>
        );
    }

    if (!isLoggedIn) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    return children;
}
