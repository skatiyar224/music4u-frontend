import React, { useEffect, useMemo, useRef, useState, useContext } from "react";
import Navbar from "../components/Navbar";
import { PlayerContext } from "../player/context/PlayerContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { listSongs, listAlbums, listExplorePlaylists, listYoutubeSongs, API_BASE } from "@/features/music/lib/api";
import { toPublicUrl } from "@/features/music/lib/media";
import { getCurrentUserId } from "@/features/music/lib/session";
import { Search, X, Loader2, Play, Music2, Disc3, ListMusic, Youtube, PlayCircle } from "lucide-react";

// ✅ YT overlay (same as Home)
import YTOverlayPlayer from "../youtube/YTOverlayPlayer";

/* ---------- helpers ---------- */
const norm = (s) => (s || "").toLowerCase().trim();

const normalizeSong = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || row.artist || "",
    image: toPublicUrl(row.image_path),
    file: toPublicUrl(row.file_path),
    duration: row.duration_seconds ? Number(row.duration_seconds) : null,
});

// -----------------Youtube Song Normalizer------------------
const normalizeYoutubeSong = (row) => {
    const thumb =
        row.thumb_url ||
        (row.image_path ? toPublicUrl(row.image_path) : "") ||
        (row.youtube_video_id ? `https://img.youtube.com/vi/${row.youtube_video_id}/hqdefault.jpg` : "");

    return {
        id: Number(row.id),
        name: row.name,
        desc: row.description || row.artist || "",
        image: thumb,
        videoId: row.youtube_video_id,
    };
};

const normalizeAlbum = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || "",
    image: toPublicUrl(row.image_path),
});

/* simple scoring: exact > prefix > contains */
const scoreMatch = (query, text) => {
    const q = norm(query);
    const t = norm(text);
    if (!q || !t) return 0;
    if (t === q) return 100;
    if (t.startsWith(q)) return 80;
    if (t.includes(q)) return 50;
    return 0;
};

const useDebounced = (value, delay = 400) => {
    const [v, setV] = useState(value);
    useEffect(() => {
        const t = setTimeout(() => setV(value), delay);
        return () => clearTimeout(t);
    }, [value, delay]);
    return v;
};

/* -------------------------------------------------- */
/*             RotatingWord (top→bottom slide)        */
/* -------------------------------------------------- */
const RotatingWord = ({ words = ["songs", "albums", "YT Videos", "playlists"], interval = 3000, duration = 600 }) => {
    const maxCh = React.useMemo(() => Math.max(...words.map((w) => w.length)), [words]);
    const [index, setIndex] = React.useState(0);
    const [prev, setPrev] = React.useState(null);
    const [animating, setAnimating] = React.useState(false);
    const idxRef = React.useRef(0);

    React.useEffect(() => {
        const id = setInterval(() => {
            const current = idxRef.current;
            const next = (current + 1) % words.length;
            setPrev(current);
            idxRef.current = next;
            setIndex(next);
        }, interval);
        return () => clearInterval(id);
    }, [interval, words.length]);

    React.useEffect(() => {
        if (prev === null && index === 0) return;
        setAnimating(false);
        const raf = requestAnimationFrame(() => setAnimating(true));
        const t = setTimeout(() => setAnimating(false), duration + 30);
        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(t);
        };
    }, [index]);

    const currentWord = words[index];
    const prevWord = prev !== null ? words[prev] : null;

    return (
        <span className="relative inline-block align-baseline overflow-hidden" style={{ height: "1.25em", width: `${maxCh}ch` }}>
            {prevWord !== null && (
                <span
                    className="absolute inset-0 flex items-center will-change-transform"
                    style={{ transform: animating ? "translateY(100%))" : "translateY(0%)", opacity: animating ? 0 : 1, transition: `transform ${duration}ms ease, opacity ${duration}ms ease` }}
                >
                    {prevWord}
                </span>
            )}
            <span
                className="absolute inset-0 flex items-center will-change-transform"
                style={{ transform: animating ? "translateY(0%)" : "translateY(-100%)", opacity: animating ? 1 : 0, transition: `transform ${duration}ms ease, opacity ${duration}ms ease` }}
            >
                {currentWord}
            </span>
        </span>
    );
};

/* === Reusable YT card (exact same UI as YTOverlay recommended) === */
const YTThumbCard = ({ item, onClick }) => (
    <button onClick={onClick} className="group text-left" title={item.name} aria-label={`Play ${item.name}`}>
        <div
            className="
        relative w-40 h-24 sm:w-48 sm:h-28 md:w-56 md:h-32
        rounded-lg overflow-hidden border border-white/10 bg-white/5
        shrink-0
      "
        >
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors" />
            <div className="absolute bottom-1.5 right-1.5">
                <span className="inline-flex items-center justify-center p-1.5 rounded-full bg-white/90 text-black shadow">
                    <PlayCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
            </div>
        </div>
        <p className="mt-1 text-[11px] sm:text-xs text-white/90 line-clamp-2 max-w-[14rem]">{item.name}</p>
        {item.desc ? <p className="text-[10px] text-white/60 line-clamp-1 max-w-[14rem]">{item.desc}</p> : null}
    </button>
);

/* -------------------------------------------------- */
/*                     Search Page                     */
/* -------------------------------------------------- */
const SearchPage = () => {
    const { playPlaylistQueue, pause } = useContext(PlayerContext);

    const [searchParams, setSearchParams] = useSearchParams();
    const [q, setQ] = useState(searchParams.get("q") || "");
    const dq = useDebounced(q, 400);

    // NOTE: songs fetch/score ab bhi rakha hai kyunki Top Result me use hota hai.
    const [loadingSongs, setLoadingSongs] = useState(false);
    const [songs, setSongs] = useState([]);

    const [loadingAlbums, setLoadingAlbums] = useState(false);
    const [albums, setAlbums] = useState([]);

    const [loadingYtSongs, setLoadingYtSongs] = useState(false);
    const [ytSongs, setYtSongs] = useState([]);

    // ✅ New: YTOverlayPlayer state (same pattern as Home)
    const [ytOpen, setYtOpen] = useState(false);
    const [ytStartIndex, setYtStartIndex] = useState(0);

    // 🔹 NEW: global public playlists (excluding current user)
    const [loadingPlaylists, setLoadingPlaylists] = useState(false);
    const [allPlaylists, setAllPlaylists] = useState([]);

    const navigate = useNavigate();
    const inputRef = useRef(null);
    const albumRailRef = useRef(null);

    const currentUserId = getCurrentUserId() || 0;

    /* focus on load */
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    /* keyboard shortcuts: '/' focus, Esc clear */
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "/" && document.activeElement !== inputRef.current) {
                e.preventDefault();
                inputRef.current?.focus();
            }
            if (e.key === "Escape" && document.activeElement === inputRef.current) {
                setQ("");
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    /* sync query string */
    useEffect(() => {
        const v = q.trim();
        const curr = (searchParams.get("q") || "").trim();
        if (v === curr) return;
        setSearchParams(v ? { q: v } : {}, { replace: true });
    }, [q, searchParams, setSearchParams]);

    /* ---- fetch blocks (debounced) ---- */
    useEffect(() => {
        let cancelled = false;
        const query = dq.trim();

        // songs (only for Top Result scoring)
        (async () => {
            if (!query) {
                setSongs([]);
                return;
            }
            try {
                setLoadingSongs(true);
                const rows = await listSongs(query);
                if (cancelled) return;
                setSongs((rows || []).map(normalizeSong));
            } catch {
                if (!cancelled) setSongs([]);
            } finally {
                if (!cancelled) setLoadingSongs(false);
            }
        })();

        // albums
        (async () => {
            if (!query) {
                setAlbums([]);
                return;
            }
            try {
                setLoadingAlbums(true);
                const rows = await listAlbums(query);
                if (cancelled) return;
                setAlbums((rows || []).map(normalizeAlbum));
            } catch {
                if (!cancelled) setAlbums([]);
            } finally {
                if (!cancelled) setLoadingAlbums(false);
            }
        })();

        // YouTube songs
        (async () => {
            if (!query) {
                setYtSongs([]);
                return;
            }
            try {
                setLoadingYtSongs(true);
                const rows = await listYoutubeSongs(query);
                if (cancelled) return;
                const cleaned = (rows || []).filter((r) => Number(r.is_active ?? 1) === 1).map(normalizeYoutubeSong);
                setYtSongs(cleaned);
            } catch {
                if (!cancelled) setYtSongs([]);
            } finally {
                if (!cancelled) setLoadingYtSongs(false);
            }
        })();

        // playlists (global)
        (async () => {
            try {
                setLoadingPlaylists(true);
                const rows = await listExplorePlaylists({ userId: currentUserId || 0, limit: 80 });
                if (cancelled) return;
                setAllPlaylists(Array.isArray(rows) ? rows : []);
            } catch (e) {
                if (!cancelled) setAllPlaylists([]);
            } finally {
                if (!cancelled) setLoadingPlaylists(false);
            }
        })();

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dq]);

    /* ---- client-filter playlists (global; NOT user-only) ---- */
    const filteredPlaylists = useMemo(() => {
        const query = norm(dq);
        if (!query) return [];
        const tokens = query.split(/\s+/).filter(Boolean);
        const match = (txt = "") => {
            const nt = norm(txt);
            return tokens.every((t) => nt.includes(t));
        };

        return (allPlaylists || []).filter((p) => match(p.name) || match(p.description || ""));
    }, [dq, allPlaylists]);

    /* ---- compute Top Result ---- */
    const topResult = useMemo(() => {
        const qstr = dq.trim();
        if (!qstr) return null;

        const scoredSongs = songs
            .map((s) => ({ type: "song", item: s, score: Math.max(scoreMatch(qstr, s.name), scoreMatch(qstr, s.desc)) }))
            .filter((x) => x.score > 0);

        const scoredYtSongs = ytSongs
            .map((s) => ({ type: "yt_song", item: s, score: Math.max(scoreMatch(qstr, s.name), scoreMatch(qstr, s.desc)) }))
            .filter((x) => x.score > 0);

        const scoredAlbums = albums
            .map((a) => ({ type: "album", item: a, score: Math.max(scoreMatch(qstr, a.name), scoreMatch(qstr, a.desc)) }))
            .filter((x) => x.score > 0);

        const scoredPlaylists = filteredPlaylists
            .map((p) => ({
                type: "playlist",
                item: p,
                score: Math.max(scoreMatch(qstr, p.name), scoreMatch(qstr, p.description || "")),
            }))
            .filter((x) => x.score > 0);

        const all = [...scoredSongs, ...scoredYtSongs, ...scoredAlbums, ...scoredPlaylists].sort((a, b) => b.score - a.score);
        return all[0] || null;
    }, [dq, songs, ytSongs, albums, filteredPlaylists]);

    const handleEnter = (e) => {
        if (e.key === "Enter" && songs.length > 0) {
            // keep for keyboard UX; does not render Songs section
            playPlaylistQueue(`search:${dq}`, songs, songs[0].id);
        }
    };

    const scrollAlbums = (dir) => {
        const el = albumRailRef.current;
        if (!el) return;
        const delta = Math.round(el.clientWidth * 0.9);
        el.scrollBy({ left: dir === "left" ? -delta : delta, behavior: "smooth" });
    };

    const ResultCount = () => (
        <p className="text-xs text-white/50">
            {ytSongs.length} video songs • {albums.length} albums • {filteredPlaylists.length} playlists
        </p>
    );

    // ✅ Open YT overlay starting from the clicked search card
    const openYoutubeOverlayAt = (song) => {
        try { pause?.(); } catch { }
        const idx = ytSongs.findIndex((x) => x.id === song.id);
        navigate("/watch", {
            state: {
                queue: ytSongs,
                startIndex: idx < 0 ? 0 : idx,
            },
        })
    };

    return (
        <div className="min-h-screen text-white">
            <Navbar />

            {/* Decorative background glow */}
            <div className="pointer-events-none fixed inset-0 z-0 [background:radial-gradient(900px_500px_at_50%_-5%,rgba(124,58,237,.18),rgba(2,6,23,0))]" />

            <div className="relative z-10 mx-auto mt-5 h-full w-full max-w-7xl bg-[#0B0B0F] px-4 pb-10">
                {/* Search header */}
                <div className="sticky top-0 z-20 -mx-4 bg-gradient-to-b from-[#0B0B0F] via-[#0B0B0F]/95 to-transparent px-4 pt-4 pb-3 backdrop-blur supports-[backdrop-filter]:bg-[#0B0B0F]/80">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Search</h1>
                        {dq.trim() && <ResultCount />}
                    </div>

                    {/* Input */}
                    <div className="mt-3">
                        <label className="relative block" aria-label="Search everything">
                            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" size={18} />
                            <input
                                ref={inputRef}
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                onKeyDown={handleEnter}
                                placeholder="Search YT videos, albums, or playlists…"
                                className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-10 outline-none ring-white/40 transition placeholder:text-white/40 focus:border-white/20 focus:ring-2"
                            />
                            {q && (
                                <button
                                    aria-label="Clear search"
                                    onClick={() => setQ("")}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md bg-white/10 hover:bg-white/15"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </label>
                    </div>
                </div>

                {/* Empty state */}
                {!dq.trim() ? (
                    <div className="mx-auto mt-16 max-w-2xl text-center text-white/70">
                        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-xl border border-white/10 bg-white/5">
                            <Music2 />
                        </div>
                        <h2 className="text-xl font-semibold">
                            Search the{" "}
                            <RotatingWord words={["songs", "albums", "YT Videos", "playlists"]} interval={3000} />
                        </h2>
                        <p className="mt-2 text-sm">Type a song, album, or your playlist name to get started.</p>
                    </div>
                ) : (
                    <div className="mt-6 space-y-10">
                        {/* ✅ Top result only (Songs list removed) */}
                        <section className="grid grid-cols-1">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">Top result</h3>
                                    {dq.trim() && <ResultCount />}
                                </div>
                                {!topResult ? (
                                    <div className="text-white/60">No strong matches.</div>
                                ) : (
                                    <button
                                        className="group flex w-full items-center gap-4 rounded-xl p-3 text-left transition hover:bg-white/5"
                                        onClick={() => {
                                            if (topResult.type === "song") playPlaylistQueue(`search:${dq}`, songs, topResult.item.id);
                                            else if (topResult.type === "yt_song") openYoutubeOverlayAt(topResult.item);
                                            else if (topResult.type === "album") navigate(`/album/${topResult.item.id}`);
                                            else navigate(`/playlist/${topResult.item.id}`);
                                        }}
                                    >
                                        {topResult.type === "playlist" ? (
                                            <div className="grid h-16 w-16 place-items-center rounded bg-white/10 text-2xl">
                                                <ListMusic />
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                <img className="h-16 w-16 rounded object-cover" src={topResult.item.image} alt="" loading="lazy" />
                                                <span className="absolute inset-0 hidden place-items-center rounded bg-black/40 group-hover:grid">
                                                    <Play size={18} />
                                                </span>
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <div className="truncate text-xl font-bold">{topResult.item.name}</div>
                                            <div className="mt-0.5 inline-flex items-center gap-2 text-xs text-white/60">
                                                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 capitalize">
                                                    {topResult.type === "yt_song" ? "video" : topResult.type}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                )}
                            </div>
                        </section>

                        {/* 🔴 Video Songs (YouTube) — SAME card UI + overlay trigger */}
                        <div className="mt-6">
                            <div className="mb-3 flex items-center gap-2">
                                <h2 className="flex items-center gap-2 text-xl font-semibold">
                                    <Youtube size={18} />
                                    Video Songs (YouTube)
                                </h2>
                                {loadingYtSongs && <Loader2 className="animate-spin" size={16} />}
                            </div>

                            {ytSongs.length === 0 ? (
                                <p className="text-white/60">{loadingYtSongs ? "Searching video songs…" : "No video songs found."}</p>
                            ) : (
                                <div className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                    {ytSongs.map((s) => (
                                        <YTThumbCard key={s.id} item={s} onClick={() => openYoutubeOverlayAt(s)} />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Albums */}
                        <section>
                            <div className="mb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-xl font-semibold">Albums</h2>
                                    {loadingAlbums && <Loader2 className="animate-spin" size={16} />}
                                </div>
                                <div className="hidden gap-2 md:flex">
                                    <button
                                        aria-label="Scroll left"
                                        onClick={() => {
                                            const el = albumRailRef.current;
                                            if (!el) return;
                                            const delta = Math.round(el.clientWidth * 0.9);
                                            el.scrollBy({ left: -delta, behavior: "smooth" });
                                        }}
                                        className="rounded-lg border border-white/10 bg-white/5 p-1 hover:bg-white/10"
                                    >
                                        ◀
                                    </button>
                                    <button
                                        aria-label="Scroll right"
                                        onClick={() => {
                                            const el = albumRailRef.current;
                                            if (!el) return;
                                            const delta = Math.round(el.clientWidth * 0.9);
                                            el.scrollBy({ left: delta, behavior: "smooth" });
                                        }}
                                        className="rounded-lg border border-white/10 bg-white/5 p-1 hover:bg-white/10"
                                    >
                                        ▶
                                    </button>
                                </div>
                            </div>

                            <div className="min-h-[2rem]">
                                {loadingAlbums && albums.length === 0 ? (
                                    <div className="flex gap-3 overflow-hidden">
                                        {Array.from({ length: 6 }).map((_, i) => (
                                            <div key={i} className="h-64 w-40 animate-pulse rounded-xl border border-white/10 bg-white/5" />
                                        ))}
                                    </div>
                                ) : albums.length === 0 ? (
                                    <p className="text-white/60">No albums found.</p>
                                ) : (
                                    <div
                                        ref={albumRailRef}
                                        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                                    >
                                        {albums.slice(0, 14).map((a) => (
                                            <button
                                                key={a.id}
                                                onClick={() => navigate(`/album/${a.id}`)}
                                                className="group min-w-[170px] snap-start rounded-xl border border-white/10 bg-white/5 p-2 transition hover:bg-white/10"
                                                title={a.desc || a.name}
                                            >
                                                <div className="relative aspect-square w-full overflow-hidden rounded-lg">
                                                    <img className="h-full w-full object-cover" src={a.image} alt="" loading="lazy" />
                                                    <span className="absolute bottom-2 right-2 hidden rounded-full bg-black/60 p-2 backdrop-blur group-hover:block">
                                                        <Disc3 size={16} />
                                                    </span>
                                                </div>
                                                <p className="mt-2 truncate text-sm font-semibold">{a.name}</p>
                                                <p className="truncate text-xs text-white/60">{a.desc}</p>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Playlists (global public, Spotify-style) */}
                        <section className="pb-8">
                            <h2 className="mb-3 text-xl font-semibold">Playlists</h2>
                            {dq.trim() && loadingPlaylists && filteredPlaylists.length === 0 ? (
                                <p className="text-white/60 flex items-center gap-2 text-sm">
                                    <Loader2 className="animate-spin" size={16} /> Searching playlists…
                                </p>
                            ) : filteredPlaylists.length === 0 ? (
                                <p className="text-white/60">No playlists found.</p>
                            ) : (
                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                                    {filteredPlaylists.map((p) => (
                                        <button
                                            key={p.id}
                                            onClick={() => navigate(`/playlist/${p.id}`)}
                                            className="group rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:bg-white/10"
                                            title={p.description || p.name}
                                        >
                                            <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#1DB954] via-[#191414] to-[#404040]">
                                                <div className="absolute inset-0 opacity-20 [background:radial-gradient(80%_80%_at_0%_0%,white,transparent)]" />
                                                <div className="relative flex h-full w-full flex-col items-start justify-between p-2">
                                                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-black/30 text-xs">
                                                        <ListMusic size={16} />
                                                    </span>
                                                    <span className="mt-auto line-clamp-2 text-sm font-semibold drop-shadow">{p.name}</span>
                                                </div>
                                            </div>
                                            {p.description && <p className="mt-1 line-clamp-2 text-xs text-white/60">{p.description}</p>}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchPage;
