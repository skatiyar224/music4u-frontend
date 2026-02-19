import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function ResetPasswordPage() {
    const [params] = useSearchParams();
    const token = params.get("token");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        if (password.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/index.php?q=auth.resetPassword`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ token, password }),
                }
            );

            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.message);

            toast.success("Password reset successful. Please login.");
            navigate("/login", { replace: true });
        } catch (e) {
            toast.error(e.message);
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="min-h-screen grid place-items-center bg-black text-white">
                <div className="text-center">
                    <h1 className="text-xl font-bold">Invalid or expired link</h1>
                    <Link to="/forgot-password" className="text-cyan-400 mt-3 inline-block">
                        Request new reset link
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={submit} className="max-w-md mx-auto mt-24">
            <input
                type="password"
                className="w-full"
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <button disabled={loading}>
                {loading ? "Saving..." : "Reset Password"}
            </button>
        </form>
    );
}
