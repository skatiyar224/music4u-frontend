import React, { useEffect, useRef, useState, useMemo } from "react";
import useYouTubeAPI from "./useYouTubeAPI";
import {
    Youtube, X, Shuffle, Repeat, SkipBack, SkipForward,
    Pause, Play, Rewind, FastForward, PlayCircle
} from "lucide-react";
import { API_BASE, listYoutubeSongs } from "@/features/music/lib/api";
import { getCurrentUserId } from "@/features/music/lib/session";

/* ---------------- helpers ---------------- */
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const shuffleList = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

async function postProgress({ userId, ytSongId, position }) {
    try {
        await fetch(`${API_BASE}/index.php?q=user.yt_play.progress`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: userId,
                yt_song_id: ytSongId,
                position_seconds: Math.max(0, Math.floor(position || 0)),
            }),
        });
    } catch { }
}

/* ---------------- component ---------------- */
const YTOverlayPlayer = ({ open, onClose, queue, startIndex = 0 }) => {
    const apiReady = useYouTubeAPI();
    const wrapRef = useRef(null);
    const containerRef = useRef(null);
    const playerRef = useRef(null);
    const timerRef = useRef(null);

    const [index, setIndex] = useState(startIndex);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isShuffle, setIsShuffle] = useState(false);
    const [isLoopOne, setIsLoopOne] = useState(false);
    const [duration, setDuration] = useState(0);
    const [current, setCurrent] = useState(0);

    const [fallback, setFallback] = useState([]);
    const [loadingFallback, setLoadingFallback] = useState(false);

    const uid = getCurrentUserId() || null;

    const loopOneRef = useRef(isLoopOne);

    const currentItem = queue?.[index] || null;
    const videoId = currentItem?.videoId || null;
    const title = currentItem?.name || "Video";

    /* ✅ Data Saver auto detect (legal) */
    const isDataSaver = useMemo(() => {
        const c = navigator.connection;
        return c?.saveData || ["slow-2g", "2g"].includes(c?.effectiveType);
    }, []);

    /* ---------------- index sync ---------------- */
    useEffect(() => {
        if (!open) return;
        const len = Array.isArray(queue) ? queue.length : 0;
        if (!len) return;
        setIndex(clamp(Number(startIndex ?? 0), 0, len - 1));
    }, [startIndex, open, queue?.length]);

    useEffect(() => {
        if (!open) return;
        const len = Array.isArray(queue) ? queue.length : 0;
        if (!len) return;
        setIndex((i) => clamp(i, 0, len - 1));
    }, [queue?.length, open]);

    useEffect(() => {
        loopOneRef.current = isLoopOne;
    }, [isLoopOne]);

    /* ---------------- controls ---------------- */
    const randomIndex = () => {
        if (!queue?.length || queue.length <= 1) return index;
        let i;
        do { i = Math.floor(Math.random() * queue.length); } while (i === index);
        return i;
    };

    const next = () => {
        if (!queue?.length) return;
        setIndex(i =>
            isShuffle ? randomIndex() : (i + 1) % queue.length
        );
    };

    const prev = () => {
        if (!queue?.length) return;
        setIndex(i =>
            (i - 1 + queue.length) % queue.length
        );
    };

    const seekRelative = (deltaSec) => {
        try {
            const now = playerRef.current?.getCurrentTime() || 0;
            const dur = playerRef.current?.getDuration() || 0;
            const t = Math.max(0, Math.min(dur, now + deltaSec));
            playerRef.current?.seekTo(t, true);
            setCurrent(Math.floor(t));
        } catch { }
    };

    /* ---------------- iframe layering ---------------- */
    const forceIframeLayering = () => {
        try {
            const iframe = playerRef.current?.getIframe?.();
            if (iframe) {
                iframe.style.position = "relative";
                iframe.style.zIndex = "0";
            }
        } catch { }
    };

    /* ---------------- PLAYER (OPTIMIZED ONLY) ---------------- */
    useEffect(() => {
        if (!open || !apiReady || !videoId || !containerRef.current) return;

        try { playerRef.current?.destroy(); } catch { }
        containerRef.current.innerHTML = "";

        const player = new window.YT.Player(containerRef.current, {
            videoId,
            playerVars: {
                autoplay: 0,               // ❌ heavy autoplay removed
                controls: 1,
                rel: 0,
                modestbranding: 1,
                playsinline: 1,
                iv_load_policy: 3,
            },
            events: {
                onReady: (ev) => {
                    forceIframeLayering();

                    /* 🎚️ LOW QUALITY START */
                    try {
                        ev.target.setPlaybackQuality(
                            isDataSaver ? "small" : "medium" // 240p / 360p
                        );
                    } catch { }

                    /* ⏳ 300ms delayed play */
                    setTimeout(() => {
                        try { ev.target.playVideo(); } catch { }
                    }, 300);

                    try {
                        const mo = new MutationObserver(forceIframeLayering);
                        mo.observe(containerRef.current, { childList: true, subtree: true });
                        player.__mo = mo;
                    } catch { }
                },

                onStateChange: async (ev) => {
                    if (ev.data === window.YT.PlayerState.PLAYING) {
                        setIsPlaying(true);
                        setDuration(Math.floor(player.getDuration() || 0));

                        if (timerRef.current) clearInterval(timerRef.current);
                        timerRef.current = setInterval(async () => {
                            try {
                                const pos = player.getCurrentTime() || 0;
                                setCurrent(Math.floor(pos));
                                if (uid && currentItem?.id) {
                                    await postProgress({
                                        userId: uid,
                                        ytSongId: Number(currentItem.id),
                                        position: pos,
                                    });
                                }
                            } catch { }
                        }, 5000);
                    }

                    if (ev.data === window.YT.PlayerState.PAUSED) {
                        setIsPlaying(false);
                        if (timerRef.current) {
                            clearInterval(timerRef.current);
                            timerRef.current = null;
                        }
                    }

                    if (ev.data === window.YT.PlayerState.ENDED) {
                        if (loopOneRef.current && currentItem?.videoId) {
                            try {
                                player.loadVideoById({
                                    videoId: currentItem.videoId,
                                    startSeconds: 0,
                                });
                            } catch { }
                        } else {
                            next();
                        }
                    }
                },

                onError: () => {
                    next();
                },
            },
        });

        playerRef.current = player;
        setCurrent(0);

        return () => {
            try {
                if (player.__mo) player.__mo.disconnect();
                player.destroy();
            } catch { }
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [open, apiReady, videoId, isDataSaver]);

    /* ---------------- progress ---------------- */
    const pct = useMemo(() => {
        if (!duration) return 0;
        return Math.min(100, Math.floor((current / duration) * 100));
    }, [current, duration]);

    const onProgressClick = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const t = Math.floor(ratio * (playerRef.current?.getDuration() || 0));
        try { playerRef.current?.seekTo(t, true); } catch { }
    };

    /* ---------------- recommended (UNCHANGED) ---------------- */
    const recommended = useMemo(() => {
        if (!queue?.length) return [];
        const after = queue.slice(index + 1);
        const before = queue.slice(0, index);
        return [...after, ...before].slice(0, 12);
    }, [queue, index]);

    useEffect(() => {
        let cancelled = false;
        const needFallback = open && recommended.length === 0;
        if (!needFallback) {
            setFallback([]);
            setLoadingFallback(false);
            return;
        }
        (async () => {
            try {
                setLoadingFallback(true);
                const rows = await listYoutubeSongs("");
                if (cancelled) return;
                const normalized = rows
                    .map(r => ({
                        id: Number(r.id),
                        name: r.name,
                        desc: r.description || r.artist || "",
                        image: r.thumb_url || `https://img.youtube.com/vi/${r.youtube_video_id}/hqdefault.jpg`,
                        videoId: r.youtube_video_id,
                    }))
                    .filter(x => x.videoId && x.id !== currentItem?.id);
                setFallback(shuffleList(normalized).slice(0, 12));
            } catch {
                if (!cancelled) setFallback([]);
            } finally {
                if (!cancelled) setLoadingFallback(false);
            }
        })();
        return () => { cancelled = true; };
    }, [open, recommended.length, currentItem?.id]);

    const visibleUpNext = recommended.length > 0 ? recommended : fallback;

    const jumpToItem = (target) => {
        const i = queue.findIndex(q => q.id === target.id);
        if (i !== -1) setIndex(i);
        else playerRef.current?.loadVideoById(target.videoId);
    };

    if (!open) return null;

    /* ---------------- UI (UNCHANGED) ---------------- */
    return (
        <div ref={wrapRef} className="yt-overlay fixed inset-0 z-[999] bg-black flex flex-col">
            <style>{`.yt-overlay iframe{position:relative!important;z-index:0!important}`}</style>

            {/* Top bar */}
            <div className="relative z-20 flex items-center justify-between px-3 sm:px-4 py-3 sm:py-4">
                <div className="flex items-center gap-2 sm:gap-3 max-w-[75%] sm:max-w-[80%]">
                    <span className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full bg-red-600/80">
                        <Youtube size={18} className="text-white" />
                    </span>
                    <p className="text-sm sm:text-base font-medium text-white/90 truncate">
                        {title}
                    </p>
                </div>
                <button
                    onClick={onClose}
                    className="rounded-full border border-white/20 bg-white/10 p-1.5 sm:p-2 text-white hover:bg-white/20"
                >
                    <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
            </div>

            {/* Content area (UNCHANGED) */}
            <div className="flex-1 min-h-0 px-2 sm:px-4 pb-[calc(env(safe-area-inset-bottom,0px)+12px)]">
                <div className="flex h-full min-h-0 flex-col lg:flex-row gap-4 lg:gap-6">
                    <div className="w-full lg:flex-[3] flex flex-col min-h-0">
                        <div className="relative z-0 w-full rounded-xl border border-white/10 overflow-hidden bg-black h-[570px] sm:h-[480px] md:h-[800px] lg:h-auto lg:aspect-video">
                            <div ref={containerRef} className="w-full h-full" />
                        </div>
                        {/* ▶️ Player Controls (Prev / Replay / Next) */}
                        <div className="mt-3 flex items-center justify-center gap-6">
                            {/* Prev */}
                            <button
                                onClick={prev}
                                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-white hover:bg-white/20 transition"
                                title="Previous Song"
                            >
                                <SkipBack className="h-5 w-5" />
                                <span className="text-sm">Prev</span>
                            </button>

                            {/* Replay One */}
                            <button
                                onClick={() => setIsLoopOne(v => !v)}
                                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition
                                ${isLoopOne
                                        ? "border-green-400 bg-green-400/20 text-green-300"
                                        : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                                    }`}
                                title="Replay current song"
                            >
                                <Repeat className="h-5 w-5" />
                                <span>Replay</span>
                            </button>

                            {/* Next */}
                            <button
                                onClick={next}
                                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-white hover:bg-white/20 transition"
                                title="Next Song"
                            >
                                <span className="text-sm">Next</span>
                                <SkipForward className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mb-[-10px] lg:hidden">
                        <span className="text-sm sm:text-base font-medium text-white/80">
                            Up next • Recommended {loadingFallback ? " (loading…)" : ""}
                        </span>
                    </div>
                    <aside className="w-full lg:flex-[1.6] lg:max-w-sm xl:max-w-md flex flex-col min-h-0 overflow-y-auto pr-1">
                        <div className="flex items-center justify-between mb-[-10px] hidden lg:block">
                            <span className="text-sm sm:text-base font-medium text-white/80">
                                Up next • Recommended {loadingFallback ? " (loading…)" : ""}
                            </span>
                        </div>
                        {visibleUpNext.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => jumpToItem(item)}
                                className="group w-full flex gap-3 rounded-lg hover:bg-white/5 p-1.5 sm:p-2 text-left"
                            >
                                <div className="relative w-40 h-24 rounded-md overflow-hidden border border-white/10 bg-white/5 shrink-0">
                                    <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                    <div className="absolute bottom-1.5 right-1.5">
                                        <span className="inline-flex p-1.5 rounded-full bg-white/90 text-black">
                                            <PlayCircle className="h-4 w-4" />
                                        </span>
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white/90 line-clamp-2">
                                        {item.name}
                                    </p>
                                    {item.desc && (
                                        <p className="text-xs text-white/60 line-clamp-2">
                                            {item.desc}
                                        </p>
                                    )}
                                </div>
                            </button>
                        ))}
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default YTOverlayPlayer;
