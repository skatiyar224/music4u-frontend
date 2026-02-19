import React, { useMemo, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { register } from "@/features/auth/lib/auth";
import AnimatedText from "../components/AnimatedText";

/* 🎵 Advanced Musical Notes Backdrop */
function MusicBackdrop() {
    const prefersReducedMotion =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return null;
    const notes = useMemo(
        () =>
            Array.from({ length: 28 }).map(() => ({
                left: Math.random() * 100,
                size: 14 + Math.random() * 20,
                delay: Math.random() * 12,
                duration: 22 + Math.random() * 20,
                drift: (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 40),
                rotate: (Math.random() > 0.5 ? 1 : -1) * (60 + Math.random() * 140),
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
}

export default function RegisterPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || "/";

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [gender, setGender] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [agree, setAgree] = useState(false); // ❗ default false
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [emailStatus, setEmailStatus] = useState(null); // null | true | false
    const [phoneStatus, setPhoneStatus] = useState(null);

    const strength = useMemo(() => {
        const s = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/].reduce(
            (acc, rx) => acc + (rx.test(password) ? 1 : 0),
            0
        );
        return Math.min(4, Math.max(0, s + (password.length >= 8 ? 1 : 0)));
    }, [password]);

    const validate = () => {
        if (!fullName) return "Please enter your full name.";
        if (!/\S+@\S+\.\S+/.test(email)) return "Enter a valid email address.";


        // 🔥 ADD THESE TWO LINES HERE
        if (emailStatus === false) return "Email already registered.";
        if (phoneStatus === false) return "Phone already registered.";

        if (!gender) return "Please select your gender.";
        if (password.length < 8) return "Password must be at least 8 characters.";
        if (password !== confirm) return "Passwords do not match.";
        if (!agree) return "You must accept the Terms & Privacy Policy.";
        return "";
    };

    const taglines = [
        "Feel the Music. Anywhere.",
        "Stream. Discover. Enjoy.",
        "Your Sound. Your World."
    ];

    const onSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const v = validate();
        if (v) return setError(v);

        try {
            setLoading(true);
            await register({ name: fullName, email, password, phone, gender, remember: true });
            localStorage.setItem("show_disclaimer", "1");
            navigate(from, { replace: true });
        } catch (err) {
            setError(
                err?.message ||
                "Registration failed due to network issue. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!email && !phone) return;

        const id = setTimeout(async () => {
            try {
                const res = await checkAvailability({ email, phone });
                setEmailStatus(res.email_available);
                setPhoneStatus(res.phone_available);
            } catch { }
        }, 600); // debounce

        return () => clearTimeout(id);
    }, [email, phone]);

    return (
        <>
            {/* 🌑 Background */}
            <div className="fixed inset-0 bg-black z-10" />
            <div className="fixed inset-0 z-20 bg-black/40 backdrop-blur-sm" />
            <MusicBackdrop />

            {/* 📝 REGISTER MODAL */}
            <div className="fixed inset-0 z-50 flex items-center justify-center px-3">
                <div className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#0b0d10] border border-white/10 shadow-2xl">
                    <div className="grid grid-cols-1 md:grid-cols-2">

                        {/* LEFT – FORM */}
                        <div className="p-6 sm:p-8 overflow-y-auto max-h-[85vh]">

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

                            {/* DESKTOP TITLE */}
                            <div>
                                <h2 className="text-2xl font-bold text-white">Create account</h2>
                                <p className="text-sm text-white/60 mt-1">
                                    Join free and start listening instantly
                                </p>
                            </div>

                            <form onSubmit={onSubmit} className="space-y-4 mt-6">
                                <input
                                    type="text"
                                    placeholder="Full name"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                />

                                <input
                                    type="email"
                                    placeholder="Email address"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                {emailStatus === false && (
                                    <p className="text-xs text-red-400">Email already registered</p>
                                )}

                                <input
                                    type="tel"
                                    placeholder="Phone number (optional)"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                                {phoneStatus === false && (
                                    <p className="text-xs text-red-400">Phone already registered</p>
                                )}

                                <select
                                    value={gender}
                                    onChange={(e) => setGender(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                >
                                    <option value="">Select Gender *</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>

                                <div className="relative">
                                    <input
                                        type={showPass ? "text" : "password"}
                                        placeholder="Password (min 8 characters)"
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 pr-12 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass((s) => !s)}
                                        className="absolute right-3 top-2.5 text-white/60 hover:text-white"
                                    >
                                        👁
                                    </button>
                                </div>

                                {/* Strength bar */}
                                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                                    <div
                                        className={`h-full transition-all ${strength >= 4
                                            ? "w-full bg-emerald-400"
                                            : strength === 3
                                                ? "w-3/4 bg-lime-400"
                                                : strength === 2
                                                    ? "w-1/2 bg-yellow-400"
                                                    : strength === 1
                                                        ? "w-1/3 bg-orange-400"
                                                        : "w-1/5 bg-red-400"
                                            }`}
                                    />
                                </div>

                                <input
                                    type="password"
                                    placeholder="Confirm password"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-cyan-400 outline-none"
                                    value={confirm}
                                    onChange={(e) => setConfirm(e.target.value)}
                                />

                                {/* ✅ TERMS (MANDATORY) */}
                                <label className="flex items-start gap-2 text-sm text-white/70">
                                    <input
                                        type="checkbox"
                                        className="mt-1 accent-cyan-400"
                                        checked={agree}
                                        onChange={(e) => setAgree(e.target.checked)}
                                    />
                                    <span>
                                        I agree to the{" "}
                                        <Link to="/terms" className="text-cyan-400 hover:underline">
                                            Terms
                                        </Link>{" "}
                                        &{" "}
                                        <Link to="/privacy" className="text-cyan-400 hover:underline">
                                            Privacy Policy
                                        </Link>
                                    </span>
                                </label>

                                {error && <p className="text-sm text-red-400">{error}</p>}

                                {/* 🚫 Disabled until agree */}
                                <button
                                    type="submit"
                                    disabled={loading || !agree}
                                    className={`w-full py-2.5 rounded-xl font-semibold text-black
    bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500
    transition-all duration-200
    ${loading || !agree ? "opacity-50 cursor-not-allowed" : "hover:scale-[1.01]"}
  `}
                                >
                                    {loading ? "Creating account..." : "Create account"}
                                </button>

                                <p className="text-center text-sm text-white/70">
                                    Already have an account?{" "}
                                    <Link to="/login" className="text-cyan-400">
                                        Sign in
                                    </Link>
                                </p>
                            </form>
                        </div>

                        {/* RIGHT – DESKTOP LOGO */}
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

            {/* 🎼 Animation CSS */}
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
