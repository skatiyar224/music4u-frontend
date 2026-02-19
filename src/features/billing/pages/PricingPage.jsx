import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, Sparkles, Crown } from "lucide-react";
import { motion } from "framer-motion";

const INR = (v) => new Intl.NumberFormat("en-IN").format(v);

const plans = [
    {
        key: "free",
        name: "Free",
        tagline: "Shuffle play • Limited skips",
        prices: { monthly: 0, yearly: 0 },
        features: [
            "Ad-supported listening",
            "Shuffle play",
            "Limited skips",
            "Standard audio quality",
        ],
        cta: "Get Started",
    },
    {
        key: "plus",
        name: "Plus",
        tagline: "Ad-free • Unlimited skips",
        prices: { monthly: 199, yearly: 1990 }, // ~17% off
        features: [
            "Ad-free listening",
            "Unlimited skips",
            "High quality audio",
            "Background play",
        ],
        cta: "Upgrade",
        popular: true,
    },
    {
        key: "family",
        name: "Family",
        tagline: "Up to 6 accounts • Controls",
        prices: { monthly: 299, yearly: 2990 }, // ~17% off
        features: [
            "6 individual accounts",
            "Ad-free on all accounts",
            "Parental controls",
            "Shared playlists",
        ],
        cta: "Choose Family",
    },
];

const cardGradients = {
    free:
        "bg-[radial-gradient(40rem_20rem_at_10%_-10%,rgba(59,130,246,.15),transparent)]",
    plus:
        "bg-[radial-gradient(60rem_28rem_at_80%_-10%,rgba(168,85,247,.22),transparent)]",
    family:
        "bg-[radial-gradient(50rem_24rem_at_50%_-10%,rgba(34,197,94,.18),transparent)]",
};

const PricingPage = () => {
    const navigate = useNavigate();
    const [billing, setBilling] = useState("monthly"); // 'monthly' | 'yearly'

    const hasAnySavings = useMemo(() => {
        return plans.some(
            (p) =>
                p.prices.yearly &&
                p.prices.monthly &&
                p.prices.yearly < p.prices.monthly * 12
        );
    }, []);

    return (
        <div className="relative min-h-screen bg-[#0B0B0F] text-white antialiased">
            {/* background glow */}
            <div className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(1200px_600px_at_50%_-10%,rgba(124,58,237,.25),rgba(2,6,23,0))]" />

            {/* Header */}
            <header className="max-w-7xl mx-auto px-4 pt-8">
                <div className="flex items-center gap-2 text-sm text-white/70">
                    <Sparkles size={16} />
                    <span>Premium features • Better sound • No ads</span>
                </div>
                <h1 className="mt-3 text-4xl md:text-5xl font-extrabold tracking-tight">
                    <button
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="h-10 w-20 flex items-center" />
                    </button>
                    Choose your plan
                </h1>

                {/* Billing toggle */}
                <div className="mt-6 flex flex-wrap items-center gap-4">
                    <div
                        role="tablist"
                        aria-label="Billing interval"
                        className="relative inline-flex items-center rounded-2xl border border-white/10 bg-white/5 p-1 shadow-sm"
                    >
                        <button
                            role="tab"
                            aria-selected={billing === "monthly"}
                            onClick={() => setBilling("monthly")}
                            className={`relative z-10 rounded-xl px-4 py-1.5 text-sm font-semibold transition ${billing === "monthly"
                                ? "text-black"
                                : "text-white/80 hover:text-white"
                                }`}
                        >
                            Monthly
                        </button>
                        <button
                            role="tab"
                            aria-selected={billing === "yearly"}
                            onClick={() => setBilling("yearly")}
                            className={`relative z-10 rounded-xl px-4 py-1.5 text-sm font-semibold transition ${billing === "yearly"
                                ? "text-black"
                                : "text-white/80 hover:text-white"
                                }`}
                        >
                            Yearly
                        </button>
                        {/* slider */}
                        <motion.span
                            layout
                            className="absolute inset-y-1 my-auto h-[calc(100%-8px)] w-1/2 rounded-xl bg-white"
                            animate={{ x: billing === "monthly" ? 0 : "100%" }}
                            transition={{ type: "spring", stiffness: 300, damping: 28 }}
                        />
                    </div>
                    {billing === "yearly" && hasAnySavings && (
                        <span className="text-sm text-emerald-400/90">
                            Save with yearly billing
                        </span>
                    )}
                </div>
            </header>

            {/* Pricing cards */}
            <main className="max-w-7xl mx-auto px-4 py-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {plans.map((plan) => {
                        const price =
                            billing === "monthly" ? plan.prices.monthly : plan.prices.yearly;
                        const priceUnit = billing === "monthly" ? "/mo" : "/yr";
                        const monthlyEq =
                            billing === "yearly" && plan.prices.monthly
                                ? Math.round(plan.prices.yearly / 12)
                                : null;

                        const hasDiscount =
                            plan.prices.yearly &&
                            plan.prices.monthly &&
                            plan.prices.yearly < plan.prices.monthly * 12;
                        const discountPct = hasDiscount
                            ? Math.round(
                                (1 - plan.prices.yearly / (plan.prices.monthly * 12)) * 100
                            )
                            : 0;

                        return (
                            <motion.div
                                key={plan.key}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35 }}
                                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] ${cardGradients[plan.key] || ""
                                    } ${plan.popular ? "ring-2 ring-purple-400/60" : ""}`}
                            >
                                {/* Popular badge */}
                                {plan.popular && (
                                    <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-purple-400 to-fuchsia-400 px-3 py-1 text-xs font-bold text-black shadow">
                                        <Crown size={14} /> Most Popular
                                    </div>
                                )}

                                {/* Yearly discount chip */}
                                {billing === "yearly" && hasDiscount && (
                                    <div className="absolute left-4 top-4 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                                        {discountPct !== 0 ? `Save ${discountPct}%` : "Free Plan"}
                                    </div>
                                )}

                                <div className="mt-6">
                                    <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>
                                    <p className="mt-1 text-sm text-white/70">{plan.tagline}</p>
                                </div>

                                <div className="mt-6">
                                    <div className="flex items-end gap-1">
                                        <span className="text-4xl font-extrabold tracking-tight">
                                            {price === 0 ? "₹0" : `₹${INR(price)}`}
                                        </span>
                                        <span className="mb-1 text-base font-medium text-white/70">
                                            {priceUnit}
                                        </span>
                                    </div>
                                    {billing === "yearly" && monthlyEq !== null && (
                                        <div className="mt-1 text-xs text-white/60">
                                            That’s ~₹{INR(monthlyEq)}/mo, billed yearly
                                        </div>
                                    )}
                                </div>

                                <ul className="mt-6 space-y-3">
                                    {plan.features.map((f, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <Check className="mt-0.5 flex-none" size={18} />
                                            <span className="text-sm leading-snug text-white/90">{f}</span>
                                        </li>
                                    ))}
                                </ul>

                                <button
                                    onClick={() => navigate("/login")}
                                    className={`mt-7 w-full rounded-xl px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${plan.popular
                                        ? "bg-gradient-to-r from-white to-white/90 text-black hover:to-white"
                                        : "bg-white text-black hover:bg-white/90"
                                        }`}
                                    aria-label={`${plan.cta} – ${plan.name}`}
                                >
                                    {plan.cta}
                                </button>

                                {/* subtle bottom highlight */}
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 translate-y-12 bg-gradient-to-t from-white/10 to-transparent opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100" />
                            </motion.div>
                        );
                    })}
                </div>

                {/* Included note */}
                <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
                    All plans include: access to the full catalog, personalized mixes, and offline-ready favorites (with supported devices).
                </div>

                {/* Fine print */}
                <p className="mt-6 text-xs leading-relaxed text-white/50">
                    Prices shown in INR. Taxes may apply. Plans auto-renew until canceled. Features shown are for demonstration in this UI—connect billing to enable purchases.
                </p>
            </main>
        </div>
    );
};

export default PricingPage;
