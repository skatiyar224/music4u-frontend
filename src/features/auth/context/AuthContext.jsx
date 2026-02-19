import React, { createContext, useContext, useEffect, useState } from "react";
import { getAuth } from "@/features/auth/lib/auth";
import { onAuthChanged } from "@/features/music/lib/session";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    const [auth, setAuth] = useState(() => getAuth());
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // initial load
        setAuth(getAuth());
        setLoading(false);

        // 🔔 listen to register / login / logout
        const unsub = onAuthChanged(() => {
            setAuth(getAuth());
        });

        return unsub;
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user: auth?.user || null,
                token: auth?.token || null,
                isLoggedIn: !!auth?.token,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
