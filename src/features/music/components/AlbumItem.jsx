import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { slugify } from "@/utils/slugify";

const AlbumItem = ({ image, name, desc, id }) => {
    const navigate = useNavigate();
    const [overflow, setOverflow] = useState(false);
    const [isTouch, setIsTouch] = useState(false);
    const [inView, setInView] = useState(false);
    const [duration, setDuration] = useState(10); // seconds
    const measureRef = useRef(null);
    const cardRef = useRef(null);

    const openAlbum = () => {
        const slug = slugify(name);
        navigate(`/album/${slug}`, {
            state: { albumId: id }, // 👈 REAL ID stays hidden
        });
    };

    // Detect touch (no hover)
    useEffect(() => {
        const mq = window.matchMedia?.("(hover: none)");
        const pointer = window.matchMedia?.("(pointer: coarse)");
        const update = () => setIsTouch(!!(mq?.matches || pointer?.matches));
        update();
        mq?.addEventListener?.("change", update);
        pointer?.addEventListener?.("change", update);
        return () => {
            mq?.removeEventListener?.("change", update);
            pointer?.removeEventListener?.("change", update);
        };
    }, []);

    // Measure overflow + adaptive duration
    useEffect(() => {
        const el = measureRef.current;
        if (!el) return;
        const check = () => {
            const isOverflow = el.scrollWidth > el.clientWidth + 1;
            setOverflow(isOverflow);
            // Adaptive speed: wider content ⇒ longer loop
            // Rough scale: 20px per second, clamped 8–18s
            const px = Math.max(el.scrollWidth, 1);
            const d = Math.max(8, Math.min(18, Math.round(px / 20)));
            setDuration(d);
        };
        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, [desc]);

    // Run only when visible (for touch)
    useEffect(() => {
        const node = cardRef.current;
        if (!node) return;
        const io = new IntersectionObserver(
            (entries) => {
                const e = entries[0];
                setInView(e.isIntersecting);
            },
            { root: null, threshold: 0.3 }
        );
        io.observe(node);
        return () => io.disconnect();
    }, []);

    const runOnTouch = isTouch && overflow && inView;

    return (
        <>
            <style>{`
        @keyframes albumitem-marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .albumitem-marquee {
          position: relative;
          height: 1.25rem; /* ~ text-sm line-height */
          overflow: hidden;
          -webkit-mask-image: linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%);
        }
        .albumitem-track {
          display: inline-block;
          white-space: nowrap;
          will-change: transform;
          animation: albumitem-marquee 10s linear infinite;
          animation-play-state: paused; /* default paused */
          padding-right: 2rem; /* gap between repeats */
        }
        /* Desktop/laptop hover */
        .group:hover .albumitem-track { animation-play-state: running; }

        /* Touch (no hover): we toggle a class from JS */
        .albumitem-track.touchrun { animation-play-state: running; }

        /* Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .albumitem-track { animation: none !important; }
        }
      `}</style>

            <div
                ref={cardRef}
                onClick={openAlbum}
                title={name}
                className="group flex-none w-[180px] p-2 px-3 rounded transition hover:bg-white/10 cursor-pointer"
            >
                <div className="w-full aspect-square overflow-hidden rounded-lg bg-white/10">
                    <img
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                    />
                </div>

                <p className="font-bold mt-2 mb-1 truncate">{name}</p>

                {!overflow ? (
                    <p ref={measureRef} className="text-slate-200 text-sm truncate" title={desc}>
                        {desc}
                    </p>
                ) : (
                    <div className="albumitem-marquee text-slate-200 text-sm" title={desc}>
                        <div
                            ref={measureRef}
                            className={`albumitem-track ${runOnTouch ? "touchrun" : ""}`}
                            style={{ animationDuration: `${duration}s` }}
                        >
                            <span className="pr-8">{desc}</span>
                            <span aria-hidden="true">{desc}</span>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default AlbumItem;
