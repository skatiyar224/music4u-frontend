import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "@/features/auth/lib/auth";

export default function LogoutPage() {
    const navigate = useNavigate();
    useEffect(() => {
        (async () => {
            await logout();
            navigate("/login");
        })();
    }, [navigate]);
    return null;
}
