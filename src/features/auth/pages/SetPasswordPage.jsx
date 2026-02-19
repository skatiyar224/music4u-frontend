// src/features/auth/pages/SetPasswordPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authHeader } from "@/features/auth/lib/auth";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;

export default function SetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters");
            return;
        }

        if (password !== confirm) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=auth.setPassword`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        ...authHeader(),
                    },
                    body: JSON.stringify({ password }),
                }
            );

            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.message || "Failed to set password");
            }

            // ✅ SUCCESS TOAST
            toast.success("Password set successfully. You can now login using email & password.");

            // ✅ Redirect to HOME
            navigate("/", { replace: true });
        } catch (e) {
            toast.error(e.message || "Failed to set password");
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <form
                onSubmit={submit}
                className="w-full max-w-md rounded-xl bg-white/5 border border-white/10 p-6"
            >
                <h1 className="text-xl font-semibold text-white">Set Password</h1>
                <p className="text-sm text-white/60 mt-1">
                    Create a password to enable email login.
                </p>

                <input
                    type="password"
                    placeholder="New password"
                    className="mt-4 w-full rounded-lg bg-black/40 border border-white/10 px-4 py-2.5 text-white"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Confirm password"
                    className="mt-3 w-full rounded-lg bg-black/40 border border-white/10 px-4 py-2.5 text-white"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                />

                {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

                <button
                    disabled={loading}
                    className="mt-5 w-full rounded-lg bg-blue-500 py-2.5 text-white font-medium"
                >
                    {loading ? "Saving…" : "Save Password"}
                </button>
            </form>
        </div>
    );
}
