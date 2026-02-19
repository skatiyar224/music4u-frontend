import React, { useContext, useEffect, useRef, useState } from "react";
import { PlayerContext } from "../player/context/PlayerContext";

const SongItem = ({ name, image, desc, id, onPlay }) => {
    const { playWithId } = useContext(PlayerContext);

    const [overflow, setOverflow] = useState(false);
    const [isTouch, setIsTouch] = useState(false);
    const [inView, setInView] = useState(false);
    const [duration, setDuration] = useState(10); // seconds

    const measureRef = useRef(null);
    const cardRef = useRef(null);

    const handleClick = () => {
        if (typeof onPlay === "function") onPlay(id);
        else playWithId(id);
    };

    // Detect touch devices (no hover)
    useEffect(() => {
        const mqHoverNone = window.matchMedia?.("(hover: none)");
        const mqCoarse = window.matchMedia?.("(pointer: coarse)");
        const update = () => setIsTouch(!!(mqHoverNone?.matches || mqCoarse?.matches));
        update();
        mqHoverNone?.addEventListener?.("change", update);
        mqCoarse?.addEventListener?.("change", update);
        return () => {
            mqHoverNone?.removeEventListener?.("change", update);
            mqCoarse?.removeEventListener?.("change", update);
        };
    }, []);

    // Measure overflow + adaptive duration
    useEffect(() => {
        const el = measureRef.current;
        if (!el) return;
        const check = () => {
            const isOverflow = el.scrollWidth > el.clientWidth + 1;
            setOverflow(isOverflow);
            // Adaptive duration: ~20px per second, clamp to 8–18s
            const px = Math.max(el.scrollWidth, 1);
            const d = Math.max(8, Math.min(18, Math.round(px / 20)));
            setDuration(d);
        };
        check();
        window.addEventListener("resize", check);
        return () => window.removeEventListener("resize", check);
    }, [desc]);

    // Only run auto marquee on touch when card is visible
    useEffect(() => {
        const node = cardRef.current;
        if (!node) return;
        const io = new IntersectionObserver(
            (entries) => setInView(entries[0].isIntersecting),
            { root: null, threshold: 0.3 }
        );
        io.observe(node);
        return () => io.disconnect();
    }, []);

    const runOnTouch = isTouch && overflow && inView;

    return (
        <>
            {/* Local CSS for marquee */}
            <style>{`
        @keyframes songitem-marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .songitem-marquee {
          position: relative;
          height: 1.25rem; /* ~ text-sm */
          overflow: hidden;
          -webkit-mask-image: linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%);
          mask-image: linear-gradient(to right, transparent 0, black 16px, black calc(100% - 16px), transparent 100%);
        }
        .songitem-track {
          display: inline-block;
          white-space: nowrap;
          will-change: transform;
          animation: songitem-marquee 10s linear infinite;
          animation-play-state: paused; /* default paused */
          padding-right: 2rem; /* gap between repeats */
        }
        /* Desktop/laptop: run on hover */
        .group:hover .songitem-track { animation-play-state: running; }
        /* Touch: JS toggles this class */
        .songitem-track.touchrun { animation-play-state: running; }

        @media (prefers-reduced-motion: reduce) {
          .songitem-track { animation: none !important; }
        }
      `}</style>

            <div
                ref={cardRef}
                onClick={handleClick}
                className="group min-w-[150px] md:min-w-[170px] lg:min-w-[180px] p-2 px-3 rounded cursor-pointer hover:bg-white/10 transition"
                title={name}
            >
                {/* Square cover */}
                <div className="w-full aspect-square overflow-hidden rounded-lg bg-white/10">
                    <img
                        src={image}
                        alt={name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                    />
                </div>

                {/* Title */}
                <p className="font-bold mt-2 mb-1 truncate">{name}</p>

                {/* Description with marquee */}
                {!overflow ? (
                    <p ref={measureRef} className="text-slate-200 text-sm truncate" title={desc}>
                        {desc}
                    </p>
                ) : (
                    <div className="songitem-marquee text-slate-200 text-sm" title={desc}>
                        <div
                            ref={measureRef}
                            className={`songitem-track ${runOnTouch ? "touchrun" : ""}`}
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

export default SongItem;
