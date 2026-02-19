import React, { useState, useMemo, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { login, setAuthFromExternal } from "@/features/auth/lib/auth";
import { Eye, EyeOff } from "lucide-react";
import { useGoogleLogin } from "@react-oauth/google";
import AnimatedText from "../components/AnimatedText";

/* 🎵 Optimized Musical Backdrop */
const MusicBackdrop = React.memo(function MusicBackdrop() {
    const prefersReducedMotion =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return null;

    const notes = useMemo(
        () =>
            Array.from({ length: 18 }).map(() => ({
                left: Math.random() * 100,
                size: 14 + Math.random() * 18,
                delay: Math.random() * 10,
                duration: 24 + Math.random() * 16,
                drift: (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 40),
                rotate: (Math.random() > 0.5 ? 1 : -1) * (60 + Math.random() * 120),
                opacity: 0.15 + Math.random() * 0.25,
                char: ["♪", "♫", "♩", "♬"][Math.floor(Math.random() * 4)],
            })),
        []
    );

    return (
        <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden">
            {notes.map((n, i) => (
                <span
                    key={i}
                    className="absolute animate-musicNote"
                    style={{
                        left: `${n.left}%`,
                        bottom: "-60px",
                        fontSize: `${n.size}px`,
                        opacity: n.opacity,
                        animationDelay: `${n.delay}s`,
                        animationDuration: `${n.duration}s`,
                        ["--drift"]: `${n.drift}px`,
                        ["--rotate"]: `${n.rotate}deg`,
                    }}
                >
                    {n.char}
                </span>
            ))}
        </div>
    );
});

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || "/";

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const taglines = [
        "Feel the Music. Anywhere.",
        "Stream. Discover. Enjoy.",
        "Your Sound. Your World."
    ];

    const googleLogin = useGoogleLogin({
        flow: "implicit",
        scope: "email profile",
        onSuccess: async (tokenResponse) => {
            try {
                setLoading(true);
                setError("");

                const res = await fetch(
                    `${import.meta.env.VITE_API_BASE_URL}/index.php?q=auth.google`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            access_token: tokenResponse.access_token,
                        }),
                    }
                );

                const data = await res.json();
                if (!res.ok || !data.token) {
                    throw new Error(data?.message || "Google login failed");
                }

                // ✅ SINGLE LINE — SAME AS NORMAL LOGIN
                setAuthFromExternal(data);

                navigate(from, { replace: true });
            } catch (e) {
                setError(e.message || "Google login failed");
            } finally {
                setLoading(false);
            }
        },
        onError: () => setError("Google login cancelled"),
    });

    const onSubmit = useCallback(
        async (e) => {
            e.preventDefault();
            if (loading) return; // 🔥 prevent double submit

            setError("");
            setLoading(true);

            try {
                await login({ email, password });
                navigate(from, { replace: true });
            } catch (err) {
                setError(
                    err?.message ||
                    "Login failed. Please check your connection and try again."
                );
            } finally {
                setLoading(false);
            }
        },
        [email, password, from, navigate, loading]
    );

    return (
        <>
            {/* 🌑 Background */}
            <div className="fixed inset-0 bg-black z-10" />
            <div className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm" />
            <MusicBackdrop />

            {/* 🔐 LOGIN MODAL */}
            <div className="fixed inset-0 z-50 flex items-center justify-center px-3">
                <div className="w-full max-w-3xl rounded-2xl overflow-hidden bg-[#0b0d10] border border-white/10 shadow-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2">

                        {/* LEFT – FORM */}
                        <div className="p-6 sm:p-8">
                            {/* ✅ MOBILE HEADER – redesigned */}
                            <div className="md:hidden mb-6">
                                {/* Row 1: Logo + Brand */}
                                <div className="flex items-center justify-center gap-3">
                                    <img
                                        src="/logo_music.png"
                                        alt="Music4U"
                                        className="w-12 drop-shadow-[0_0_18px_rgba(59,130,246,0.55)]"
                                    />
                                    <h1 className="text-xl font-bold text-white tracking-tight">
                                        Music4U

                                        {/* Row 2: Paragraph */}
                                        <p className="mt-2 text-center text-sm text-white/60 leading-relaxed">
                                            Feel the music. Anywhere.
                                        </p>
                                    </h1>
                                </div>

                                {/* Divider */}
                                <div className="mt-4 h-px w-full bg-white/10" />
                            </div>

                            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
                            <p className="text-sm text-white/60 mt-1">
                                Login to continue listening
                            </p>

                            {/* GOOGLE */}
                            <button
                                onClick={() => googleLogin()}
                                className="mt-6 w-full flex items-center justify-center gap-3 border border-white/10 rounded-xl py-2.5 text-white hover:bg-white/5"
                            >
                                <img
                                    src="https://www.svgrepo.com/show/475656/google-color.svg"
                                    className="h-5"
                                    alt="Google"
                                />
                                Continue with Google
                            </button>

                            <div className="my-5 text-center text-xs text-white/40">
                                OR LOGIN WITH EMAIL
                            </div>

                            {/* Manual Login Form */}
                            <form onSubmit={onSubmit} className="space-y-4 mt-6">
                                <input
                                    type="email"
                                    placeholder="Email address"
                                    autoComplete="email"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />

                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Password"
                                        autoComplete="current-password"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 pr-11 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />

                                    {password && (
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-5 w-5" />
                                            ) : (
                                                <Eye className="h-5 w-5" />
                                            )}
                                        </button>
                                    )}
                                </div>

                                {error && <p className="text-sm text-red-400">{error}</p>}

                                <button
                                    disabled={loading}
                                    className={`w-full py-2.5 rounded-xl font-semibold text-black
                    bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500
                    transition ${loading ? "opacity-50 cursor-not-allowed" : "hover:opacity-90"}
                  `}
                                >
                                    {loading ? "Signing in..." : "Continue"}
                                </button>
                            </form>

                            <div className="flex justify-between items-center mt-4 text-sm">
                                <Link to="/forgot-password" className="text-white/60">
                                    Forgot password?
                                </Link>
                                <Link to="/register" className="text-cyan-400">
                                    Create account
                                </Link>
                            </div>
                        </div>

                        {/* RIGHT – DESKTOP PANEL */}
                        <div className="hidden md:flex flex-col items-center justify-center bg-[#0E1117] px-14">

                            {/* Logo */}
                            <img
                                src="/logo_music.png"
                                alt="Music4U"
                                className="w-12 mb-6 opacity-95"
                            />

                            {/* Brand name */}
                            <h2 className="text-2xl font-semibold text-white tracking-tight">
                                Music4U
                            </h2>

                            {/* Tagline */}
                            <p className="mt-2 text-sm text-white/60 text-center leading-relaxed max-w-xs">
                                Listen to the latest music, discover new articles, and enjoy unlimited streaming.
                            </p>

                            {/* Divider */}
                            <div className="my-8 h-px w-32 bg-white/10" />

                            {/* Supporting text */}
                            <p className="text-xs text-white/40 uppercase tracking-widest text-center">
                                <AnimatedText
                                    texts={taglines}
                                    speed={110}
                                    pause={1800}
                                />
                            </p>

                        </div>
                    </div>
                </div>
            </div>

            {/* 🎼 Animation CSS (stable, single injection) */}
            <style>{`
        @keyframes musicNoteFloat {
          0% { transform: translate(0,0) rotate(0deg) scale(0.9); opacity: 0; }
          10% { opacity: 1; }
          50% {
            transform: translate(var(--drift), -60vh)
              rotate(calc(var(--rotate) / 2)) scale(1.05);
          }
          100% {
            transform: translate(calc(var(--drift) * -1), -120vh)
              rotate(var(--rotate)) scale(1.15);
            opacity: 0;
          }
        }
        .animate-musicNote {
          animation: musicNoteFloat linear infinite;
          color: white;
          filter: drop-shadow(0 0 6px rgba(34,211,238,0.35));
        }
      `}</style>
        </>
    );
}
