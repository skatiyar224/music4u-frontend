import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { Home, Music } from "lucide-react";

const Page404 = () => {
    const navigate = useNavigate();

    const root = useRef(null);
    const glow = useRef(null);
    const camera = useRef(null);
    const title = useRef(null);
    const subtitle = useRef(null);
    const icon = useRef(null);
    const spectrumBars = useRef([]);

    useEffect(() => {
        const ctx = gsap.context(() => {

            /* 🎥 CAMERA INTRO (cinematic) */
            gsap.from(camera.current, {
                scale: 1.25,
                filter: "blur(18px)",
                opacity: 0,
                duration: 1.4,
                ease: "power4.out",
            });

            /* 🔮 AMBIENT GLOW BREATHING */
            gsap.to(glow.current, {
                scale: 1.3,
                opacity: 0.55,
                duration: 5,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
            });

            /* 🎧 ICON FLOAT (micro motion) */
            gsap.to(icon.current, {
                y: -16,
                rotate: 10,
                duration: 4,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
            });

            /* 🔥 TEXT REVEAL */
            gsap.from([title.current, subtitle.current], {
                y: 80,
                opacity: 0,
                stagger: 0.18,
                duration: 1,
                delay: 0.6,
                ease: "power4.out",
            });

            /* 🎼 SPECTRUM SCAN (music illusion) */
            spectrumBars.current.forEach((bar, i) => {
                gsap.to(bar, {
                    scaleY: () => gsap.utils.random(0.3, 1.4),
                    duration: gsap.utils.random(0.6, 1.4),
                    delay: i * 0.06,
                    repeat: -1,
                    yoyo: true,
                    ease: "sine.inOut",
                    transformOrigin: "bottom",
                });
            });

            /* ⚡ RARE GLITCH BURST (every ~6s) */
            gsap.to(title.current, {
                x: () => gsap.utils.random(-6, 6),
                skewX: () => gsap.utils.random(-4, 4),
                duration: 0.14,
                repeat: -1,
                repeatDelay: 6,
                ease: "steps(1)",
            });

            /* 🖱️ PARALLAX DEPTH (mouse) */
            const onMove = (e) => {
                const x = (e.clientX / window.innerWidth - 0.5) * 30;
                const y = (e.clientY / window.innerHeight - 0.5) * 30;

                gsap.to(glow.current, { x: x * 0.6, y: y * 0.6, duration: 0.6 });
                gsap.to(title.current, { x: x * 0.3, y: y * 0.3, duration: 0.6 });
                gsap.to(icon.current, { x: x * 0.4, y: y * 0.4, duration: 0.6 });
            };

            window.addEventListener("mousemove", onMove);
            return () => window.removeEventListener("mousemove", onMove);
        }, root);

        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={root}
            className="min-h-screen bg-black text-white overflow-hidden flex items-center justify-center"
        >
            {/* 🎥 CAMERA LAYER */}
            <div ref={camera} className="absolute inset-0 flex items-center justify-center">

                {/* 🔮 GLOW */}
                <div
                    ref={glow}
                    className="absolute w-[600px] h-[600px] rounded-full bg-fuchsia-500/30 blur-[160px]"
                />

                {/* 🎼 SPECTRUM */}
                <div className="absolute bottom-24 flex gap-[6px] items-end">
                    {Array.from({ length: 24 }).map((_, i) => (
                        <div
                            key={i}
                            ref={(el) => (spectrumBars.current[i] = el)}
                            className="w-[6px] h-16 bg-gradient-to-t from-white/20 to-white/80 rounded-full"
                        />
                    ))}
                </div>

                {/* 🎧 CONTENT */}
                <div className="relative z-10 text-center max-w-xl px-4">
                    <div className="flex justify-center mb-10">
                        <div
                            ref={icon}
                            className="h-24 w-24 rounded-full bg-white/10 flex items-center justify-center"
                        >
                            <Music size={42} className="text-white/80" />
                        </div>
                    </div>

                    <h1
                        ref={title}
                        className="text-8xl md:text-9xl font-extrabold tracking-tight mb-4"
                    >
                        404
                    </h1>

                    <p
                        ref={subtitle}
                        className="text-xl font-semibold mb-2"
                    >
                        Track Not Found
                    </p>

                    <p className="text-sm text-white/60 mb-10 leading-relaxed">
                        The music stopped mid-beat.
                        This page never made it to the playlist.
                    </p>

                    <button
                        onClick={() => navigate("/")}
                        className="inline-flex items-center gap-2 rounded-xl bg-white text-black px-7 py-3 font-semibold hover:scale-105 transition"
                    >
                        <Home size={18} />
                        Back to Home
                    </button>

                    <p className="mt-8 text-xs tracking-widest uppercase text-white/40">
                        Feel the Music. Anywhere.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Page404;
