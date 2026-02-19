import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { adminSignIn } from "@/features/admin/lib/adminAuth";
import {
    ArrowLeft,
    Mail,
    Lock,
    User2,
    Music2,
    Eye,
    EyeOff,
} from "lucide-react";

const AdminLogin = () => {
    const [email, setEmail] = useState("");
    const [name, setName] = useState("Admin");
    const [password, setPassword] = useState("");
    const [err, setErr] = useState("");
    const [showPass, setShowPass] = useState(false);

    const nav = useNavigate();
    const loc = useLocation();

    const onSubmit = (e) => {
        e.preventDefault();
        setErr("");

        if (!email || !password) {
            return setErr("Enter email & password");
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPassword = password.trim();

        // ✅ hard-coded admin credentials
        if (
            normalizedEmail !== "admin@gmail.com" ||
            normalizedPassword !== "admin123"
        ) {
            return setErr("Invalid email or password");
        }

        // ✅ success: same as before
        adminSignIn({ email: normalizedEmail, name });
        const dest = loc.state?.from?.pathname || "/admin";
        nav(dest, { replace: true });
    };

    return (
        <div className="relative min-h-screen bg-slate-100 text-slate-900 overflow-hidden">
            {/* subtle light background blobs (not pure white) */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-sky-200/60 blur-3xl" />
                <div className="absolute bottom-[-5rem] right-[-3rem] h-72 w-72 rounded-full bg-indigo-200/50 blur-3xl" />
            </div>

            {/* Main layout */}
            <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8 shadow-2xl">
                <div className="w-full max-w-5xl rounded-3xl border border-slate-200 bg-slate-50 shadow-xl overflow-hidden">
                    <div className="grid gap-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] shadow-4xl">
                        {/* Left: brand / hero panel */}
                        <div className="relative hidden md:flex flex-col justify-between border-r border-slate-200 bg-gradient-to-br from-sky-100 via-slate-50 to-indigo-100 px-8 py-7">
                            <div className="space-y-6">
                                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-[11px] font-medium text-sky-800 tracking-[0.18em] uppercase">
                                    <Music2 className="h-3.5 w-3.5" />
                                    Music Admin
                                </div>

                                <div>
                                    <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-slate-900">
                                        Control your{" "}
                                        <span className="text-sky-700">sound universe</span>.
                                    </h1>
                                    <p className="mt-3 text-sm text-slate-600 max-w-md">
                                        Secure access to the admin console to manage songs, albums,
                                        genres, playlists and users from a single, powerful
                                        dashboard.
                                    </p>
                                </div>

                                <div className="mt-6 grid gap-3 text-xs text-slate-700">
                                    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/90 px-3 py-3 shadow-sm">
                                        <div className="mt-0.5 h-7 w-7 shrink-0 rounded-xl bg-sky-100 border border-sky-200 flex items-center justify-center">
                                            <span className="text-[11px] font-semibold text-sky-800">
                                                01
                                            </span>
                                        </div>
                                        <div>
                                            <div className="font-medium text-slate-900">
                                                Role-based access (admin only)
                                            </div>
                                            <div className="text-slate-600 text-[11px] mt-0.5">
                                                Keep your content and analytics restricted to trusted
                                                admins.
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/90 px-3 py-3 shadow-sm">
                                        <div className="mt-0.5 h-7 w-7 shrink-0 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                                            <span className="text-[11px] font-semibold text-emerald-700">
                                                02
                                            </span>
                                        </div>
                                        <div>
                                            <div className="font-medium text-slate-900">
                                                Real-time content control
                                            </div>
                                            <div className="text-slate-600 text-[11px] mt-0.5">
                                                Update tracks, curate playlists, and manage users in
                                                seconds.
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-between text-[11px] text-slate-500">
                                <div>Secure admin area • Internal use only</div>
                                <div className="hidden sm:block">
                                    © {new Date().getFullYear()} Music Admin
                                </div>
                            </div>
                        </div>

                        {/* Right: login form */}
                        <div className="px-6 py-7 sm:px-8 sm:py-8 flex items-center justify-center bg-slate-50">
                            <div className="w-full max-w-sm">
                                {/* Back button (optional) */}
                                <button
                                    type="button"
                                    onClick={() => nav("/", { replace: false })}
                                    className="mb-4 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-700"
                                >
                                    <ArrowLeft className="h-3.5 w-3.5" />
                                    Back to site
                                </button>

                                {/* Mobile heading */}
                                <div className="mb-6 md:hidden">
                                    <div className="inline-flex items-center gap-2 rounded-full border border-sky-300 bg-sky-50 px-3 py-1 text-[11px] font-medium text-sky-800 tracking-[0.18em] uppercase">
                                        <Music2 className="h-3.5 w-3.5" />
                                        Admin Console
                                    </div>
                                    <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                                        Sign in to dashboard
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Use your admin credentials to continue.
                                    </p>
                                </div>

                                {/* Desktop heading */}
                                <div className="hidden md:block mb-6">
                                    <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                                        Admin Login
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-500">
                                        This area is restricted to authorized admins only.
                                    </p>
                                </div>

                                <form onSubmit={onSubmit} className="space-y-4">
                                    {/* Display Name */}
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-medium text-slate-700">
                                            Display Name
                                        </label>
                                        <div className="relative">
                                            <User2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                className="w-full rounded-lg border border-slate-300 bg-white px-9 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Admin name"
                                            />
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-medium text-slate-700">
                                            Email
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="email"
                                                className="w-full rounded-lg border border-slate-300 bg-white px-9 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="admin@gmail.com"
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-medium text-slate-700">
                                            Password
                                        </label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type={showPass ? "text" : "password"}
                                                className="w-full rounded-lg border border-slate-300 bg-white px-9 pr-10 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="admin123"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPass((v) => !v)}
                                                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-600"
                                                aria-label={showPass ? "Hide password" : "Show password"}
                                            >
                                                {showPass ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        <div className="flex items-center justify-between mt-1">
                                            <span className="text-[11px] text-slate-500">
                                                Default admin:{" "}
                                                <span className="font-semibold">admin@gmail.com</span> /{" "}
                                                <span className="font-semibold">admin123</span>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Error */}
                                    {err && (
                                        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                                            {err}
                                        </p>
                                    )}

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 transition"
                                    >
                                        Sign in to Admin
                                    </button>

                                    {/* tiny footer note on mobile */}
                                    <div className="mt-3 text-[11px] text-slate-500 text-center md:hidden">
                                        © {new Date().getFullYear()} Music Admin — Internal use
                                        only
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
