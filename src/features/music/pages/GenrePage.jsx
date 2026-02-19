// src/features/music/pages/GenrePage.jsx
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { toPublicUrl } from "@/features/music/lib/media";
import {
    listGenres,
    listYoutubeSongs,
    listGenreYtVideoIds, // ✅ add this in lib/api similar to listAlbumYtVideoIds
} from "@/features/music/lib/api";
import { PlayerContext } from "../player/context/PlayerContext";
import {
    ArrowLeft,
    Youtube,
    Loader2,
    ChevronLeft,
    ChevronRight,
    Play,
    Shuffle,
} from "lucide-react";
import YTOverlayPlayer from "../youtube/YTOverlayPlayer";

/* ------------ helpers ------------ */
const normalizeYoutubeSong = (row) => {
    const videoId =
        row.youtube_video_id || row.videoId || row.yt_video_id || row.ytId || null;

    const thumb =
        row.thumb_url ||
        row.image_url ||
        (row.image_path ? toPublicUrl(row.image_path) : "") ||
        (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "");

    return {
        id: Number(row.id),
        name: row.name,
        desc: row.description || row.artist || "",
        image: thumb,
        videoId,
    };
};

const SectionTitle = ({ title, right, subtitle, icon: Icon }) => (
    <div className="mb-3 flex items-end justify-between">
        <div>
            <div className="flex items-center gap-2">
                {Icon && (
                    <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5">
                        <Icon size={16} />
                    </span>
                )}
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                    {title}
                </h2>
            </div>
            {subtitle && <p className="mt-1 text-xs text-white/50">{subtitle}</p>}
        </div>
        {right}
    </div>
);

const ScrollButtons = ({ onPrev, onNext }) => (
    <div className="hidden gap-2 md:flex">
        <button
            aria-label="Scroll left"
            onClick={onPrev}
            className="rounded-lg border border-white/10 bg-white/5 p-1 hover:bg-white/10"
        >
            <ChevronLeft size={18} />
        </button>
        <button
            aria-label="Scroll right"
            onClick={onNext}
            className="rounded-lg border border-white/10 bg-white/5 p-1 hover:bg-white/10"
        >
            <ChevronRight size={18} />
        </button>
    </div>
);

const GenrePage = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { pause } = useContext(PlayerContext);

    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");
    const [genre, setGenre] = useState(null);

    // YT state
    const [ytLoading, setYtLoading] = useState(true);
    const [ytSongs, setYtSongs] = useState([]);
    const [ytOpen, setYtOpen] = useState(false);
    const [ytStartIndex, setYtStartIndex] = useState(0);

    const ytRailRef = useRef(null);

    // load genre meta
    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                setErr("");
                setLoading(true);

                const allGenres = await listGenres();
                const g = (allGenres || []).find((x) => x.slug === slug);
                if (!g) {
                    if (mounted) setGenre(null);
                    return;
                }
                if (!mounted) return;

                setGenre({
                    id: Number(g.id),
                    name: g.name,
                    slug: g.slug,
                    color1: g.color1 || "#3b82f6",
                    color2: g.color2 || "#9333ea",
                    iconUrl: g.icon_path ? toPublicUrl(g.icon_path) : null,
                });
            } catch (e) {
                setErr(e?.message || "Failed to load genre");
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => {
            mounted = false;
        };
    }, [slug]);

    // load YT mapping for genre -> ordered videos; fallback to search by genre name
    useEffect(() => {
        if (!genre?.id) return;
        let cancelled = false;
        (async () => {
            try {
                setYtLoading(true);

                // 1) mapping IDs for this genre (ordered)
                const mappedIds = (await listGenreYtVideoIds(genre.id)) || []; // e.g. [12,9,31]
                if (cancelled) return;

                if (mappedIds.length) {
                    // load whole YT library once (or use a paginated list endpoint),
                    // then order by mappedIds
                    const all = (await listYoutubeSongs("")) || [];
                    const lib = all
                        .filter((r) => Number(r.is_active ?? 1) === 1)
                        .map(normalizeYoutubeSong)
                        .filter((r) => !!r.videoId);
                    const byId = new Map(lib.map((x) => [Number(x.id), x]));
                    const ordered = mappedIds
                        .map((id) => byId.get(Number(id)))
                        .filter(Boolean);
                    setYtSongs(ordered);
                } else {
                    // 2) fallback: search by genre name; else popular/default
                    const q = (genre?.name || "").trim();
                    let rows = [];
                    if (q) rows = (await listYoutubeSongs(q)) || [];
                    if (!rows?.length) rows = (await listYoutubeSongs("")) || [];
                    const cleaned = rows
                        .filter((r) => Number(r.is_active ?? 1) === 1)
                        .map(normalizeYoutubeSong)
                        .filter((r) => !!r.videoId);
                    setYtSongs(cleaned);
                }
            } catch {
                setYtSongs([]);
            } finally {
                if (!cancelled) setYtLoading(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [genre?.id, genre?.name]);

    const scrollBy = (ref, dir = 1) => {
        const el = ref.current;
        if (!el) return;
        const delta = Math.round(el.clientWidth * 0.9);
        el.scrollBy({ left: dir > 0 ? delta : -delta, behavior: "smooth" });
    };

    const openYoutubeOverlayAt = (song) => {
        try {
            pause?.(); // stop audio player if active
        } catch { }
        const idx = ytSongs.findIndex((x) => x.id === song.id);
        navigate("/watch", {
            state: {
                queue: ytSongs,
                startIndex: idx < 0 ? 0 : idx,
            },
        })
    };

    if (loading && !genre) {
        return (
            <>
                <Navbar />
                <div className="mx-auto mt-10 max-w-7xl px-4 text-white/70">Loading…</div>
            </>
        );
    }

    if (!genre) {
        return (
            <>
                <Navbar />
                <div className="mx-auto mt-10 max-w-7xl px-4">
                    <div className="rounded-lg border border-white/10 bg-white/5 p-4">
                        <p className="text-white/70">Genre not found.</p>
                        <button
                            onClick={() => navigate(-1)}
                            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10"
                        >
                            <ArrowLeft size={16} /> Go back
                        </button>
                    </div>
                </div>
            </>
        );
    }

    return (
        <div className="relative min-h-screen bg-[#0B0B0F] text-white p-4">
            <Navbar />

            {/* subtle glow */}
            <div className="pointer-events-none fixed inset-0 -z-10 [background:radial-gradient(900px_500px_at_50%_-5%,rgba(124,58,237,.18),rgba(2,6,23,0))]" />

            <div className="mx-auto w-full max-w-7xl px-4">
                {/* Header */}
                <div className="mt-6 flex flex-wrap items-end gap-5">
                    <div
                        className="grid h-28 w-28 place-items-center rounded-xl border border-white/10"
                        style={{
                            backgroundImage: `linear-gradient(135deg, ${genre.color1}, ${genre.color2})`,
                        }}
                        aria-label={`${genre.name} artwork`}
                    >
                        {genre.iconUrl ? (
                            <img
                                src={genre.iconUrl}
                                alt=""
                                className="h-10 w-10 object-contain"
                            />
                        ) : (
                            <span className="text-2xl font-bold drop-shadow">
                                {genre.name[0]}
                            </span>
                        )}
                    </div>
                    <div className="pb-2">
                        <p className="text-xs text-white/60">Genre</p>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                            {genre.name}
                        </h1>
                        <p className="mt-2 text-xs text-white/50">
                            {ytSongs.length} video songs
                        </p>

                        {/* Quick play controls (YT queue) */}
                        {ytSongs.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                    onClick={() => openYoutubeOverlayAt(ytSongs[0])}
                                    className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-black hover:bg-white/90"
                                >
                                    <Play size={16} /> Play All
                                </button>
                                <button
                                    onClick={() =>
                                        openYoutubeOverlayAt(
                                            ytSongs[Math.floor(Math.random() * ytSongs.length)]
                                        )
                                    }
                                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10"
                                >
                                    <Shuffle size={16} /> Shuffle
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {err && (
                    <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                        {err}
                    </div>
                )}

                {/* Video Songs (YouTube) */}
                <section className="mt-8 pb-10">
                    <SectionTitle
                        icon={Youtube}
                        title="Video Songs (YouTube)"
                        subtitle={`Handpicked & mapped videos for ${genre.name}`}
                        right={
                            <ScrollButtons
                                onPrev={() => scrollBy(ytRailRef, -1)}
                                onNext={() => scrollBy(ytRailRef, 1)}
                            />
                        }
                    />

                    {ytLoading ? (
                        <div className="flex gap-3 overflow-hidden pb-2">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-56 w-40 animate-pulse rounded-xl border border-white/10 bg-white/5"
                                />
                            ))}
                        </div>
                    ) : ytSongs.length === 0 ? (
                        <p className="text-white/60">No related video songs yet.</p>
                    ) : (
                        <div
                            ref={ytRailRef}
                            className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                            aria-label="Genre related video songs"
                        >
                            {ytSongs.map((s) => (
                                <button
                                    key={s.id}
                                    className="group min-w-[12rem] snap-start rounded-xl border border-white/10 bg-white/5 p-2 text-left transition hover:bg-white/10"
                                    onClick={() => openYoutubeOverlayAt(s)}
                                    title={s.desc || s.name}
                                >
                                    <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                                        <img
                                            className="h-full w-full object-cover"
                                            src={s.image}
                                            alt=""
                                            loading="lazy"
                                        />
                                        <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                                            <Youtube size={22} />
                                        </span>
                                        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] uppercase tracking-wide">
                                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                                            YouTube
                                        </span>
                                    </div>
                                    <p className="mt-2 truncate text-sm font-semibold">{s.name}</p>
                                    <p className="truncate text-xs text-white/60">{s.desc}</p>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default GenrePage;
