import React, { useState, useCallback } from "react";
import { Link } from "react-router-dom";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const onSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/index.php?q=auth.forgotPassword`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email }),
                }
            );

            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            setSuccess(data.message);
            setEmail("");
        } catch (e) {
            setError(e.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black px-3">
            <div className="w-full max-w-md rounded-2xl bg-[#0b0d10] border border-white/10 shadow-2xl p-6 sm:p-8 text-white">
                <div className="text-center mb-6">
                    <img
                        src="/logo_music.png"
                        alt="logo"
                        className="mx-auto w-20 drop-shadow-[0_0_25px_rgba(59,130,246,0.6)]"
                    />
                    <h1 className="mt-4 text-2xl font-bold">Forgot Password</h1>
                    <p className="text-white/60 text-sm mt-1">
                        We’ll send you a reset link
                    </p>
                </div>

                <form onSubmit={onSubmit} className="space-y-4">
                    <input
                        type="email"
                        required
                        placeholder="Enter your email"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    {error && <p className="text-sm text-red-400">{error}</p>}
                    {success && <p className="text-sm text-green-400">{success}</p>}

                    <button
                        disabled={loading}
                        className={`w-full py-2.5 rounded-xl font-semibold text-black
              bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500
              transition ${loading ? "opacity-50 cursor-not-allowed" : "hover:opacity-90"
                            }`}
                    >
                        {loading ? "Sending..." : "Send reset link"}
                    </button>
                </form>

                <div className="text-center mt-5 text-sm">
                    <Link to="/login" className="text-cyan-400">
                        Back to login
                    </Link>
                </div>
            </div>
        </div>
    );
}
