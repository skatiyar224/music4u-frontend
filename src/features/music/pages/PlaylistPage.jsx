// src/features/music/pages/PlaylistPage.jsx
// PlaylistPage.jsx — YT-only playlists (view any playlist, CRUD only for owner)

import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { usePlaylist } from "../playlists/context/PlaylistContext";
import { assets } from "../../../assets/assets";
import { listYoutubeSongs } from "@/features/music/lib/api";
import { toPublicUrl } from "@/features/music/lib/media";
import { getCurrentUserId } from "@/features/music/lib/session";
import { Plus, Search, Clock, Play, Shuffle, Trash2, Youtube } from "lucide-react";
import YTOverlayPlayer from "../youtube/YTOverlayPlayer";

/* ----------------- helpers ----------------- */
const fmtDur = (sec) => {
    if (sec == null || sec === "" || Number.isNaN(sec)) return "";
    const s = Math.max(0, Number(sec) | 0);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return h > 0
        ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
        : `${m}:${String(r).padStart(2, "0")}`;
};

// Normalize anything that looks like a YT video row
const normalizeYoutubeItem = (row) => {
    const id = Number(row.id);
    const name = row.name;
    const desc = row.description || row.artist || "";
    const videoId =
        row.youtube_video_id ||
        row.videoId ||
        row.yt_video_id ||
        row.ytId ||
        null;

    const thumb =
        row.thumb_url ||
        row.image_url ||
        row.imageUrl ||
        (row.image_path ? toPublicUrl(row.image_path) : "") ||
        (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "");

    // duration could be missing; keep if present
    const duration =
        row.duration_seconds != null
            ? Number(row.duration_seconds)
            : row.duration != null
                ? Number(row.duration)
                : null;

    return { id, name, desc, image: thumb, videoId, duration };
};

/* ----------------- component ----------------- */
const PlaylistPage = () => {
    const { id } = useParams();
    const {
        getById,
        loadPlaylistDetail,

        // EXPECTED: provide these in your PlaylistContext (map to your backend)
        addYoutubeToPlaylist,
        removeYoutubeFromPlaylist,

        // fallback: if your context still only has addSongToPlaylist/removeSongFromPlaylist,
        // you can export wrappers with these names that call your YT endpoints internally.
    } = usePlaylist();

    // state
    const [detail, setDetail] = useState({ playlist: null, videos: [] });
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    const [showAdder, setShowAdder] = useState(false);
    const [q, setQ] = useState("");
    const [loadingAdder, setLoadingAdder] = useState(false);
    const [ytLibrary, setYtLibrary] = useState([]);

    // overlay player
    const [ytOpen, setYtOpen] = useState(false);
    const [startIndex, setStartIndex] = useState(0);

    // load playlist detail (assumes backend returns YT items;
    // if your API still returns "songs", map them via normalizeYoutubeItem)
    useEffect(() => {
        let mounted = true;
        (async () => {
            setLoading(true);
            setErr("");
            try {
                const data = await loadPlaylistDetail(id);

                if (!mounted) return;

                // try common shapes:
                const rawList =
                    data?.yt_videos ||
                    data?.videos ||
                    data?.items ||
                    data?.songs || // legacy key; may contain YT items in your system
                    [];

                const videos = (rawList || [])
                    .map(normalizeYoutubeItem)
                    .filter((v) => v.videoId); // ensure YT-only

                setDetail({ playlist: data.playlist || data?.meta || null, videos });
            } catch (e) {
                if (mounted) {
                    setErr(e?.message || "Failed to load playlist");
                    setDetail({ playlist: null, videos: [] });
                }
            } finally {
                if (mounted) setLoading(false);
            }
        })();
        return () => {
            mounted = false;
        };
    }, [id, loadPlaylistDetail]);

    // derived
    const playlistSummary = getById(id); // cached summary if present
    const currentUserId = getCurrentUserId();
    const ownerId = Number(detail.playlist?.user_id ?? playlistSummary?.user_id ?? 0);
    const isOwner = Boolean(currentUserId && ownerId) && Number(currentUserId) === ownerId;

    const currentVideos = detail.videos || [];
    const orderedIds = currentVideos.map((v) => v.id);

    const createdAt = detail.playlist?.created_at || detail.playlist?.createdAt;
    const createdStr = createdAt ? new Date(createdAt).toLocaleDateString() : "";

    // Some rows may have duration, sum it if available
    const totalDuration = useMemo(
        () => currentVideos.reduce((t, v) => t + (v.duration || 0), 0),
        [currentVideos]
    );

    // adder: search YT videos
    useEffect(() => {
        if (!showAdder) return;
        let cancelled = false;

        (async () => {
            try {
                setLoadingAdder(true);
                const rows = await listYoutubeSongs(q || "");
                if (cancelled) return;
                const cleaned = (rows || [])
                    .filter((r) => Number(r.is_active ?? 1) === 1)
                    .map(normalizeYoutubeItem)
                    .filter((v) => v.videoId);
                setYtLibrary(cleaned);
            } catch {
                if (!cancelled) setYtLibrary([]);
            } finally {
                if (!cancelled) setLoadingAdder(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [showAdder, q]);

    // actions
    const refreshDetail = async () => {
        const data = await loadPlaylistDetail(id);
        const rawList =
            data?.yt_videos || data?.videos || data?.items || data?.songs || [];
        const videos = (rawList || [])
            .map(normalizeYoutubeItem)
            .filter((v) => v.videoId);
        setDetail({ playlist: data.playlist || data?.meta || null, videos });
    };

    const onAdd = async (ytId) => {
        if (!isOwner) return;
        await addYoutubeToPlaylist(
            Number(id),
            Number(ytId),
            Number(currentUserId)
        );
        await refreshDetail();
    };

    const onRemove = async (ytId) => {
        if (!isOwner) return;
        await removeYoutubeFromPlaylist({
            playlistId: Number(id),
            ytVideoId: Number(ytId),
            userId: Number(currentUserId),
        });
        await refreshDetail();
    };

    const openOverlayAt = (video) => {
        const idx = currentVideos.findIndex((v) => v.id === video.id);
        navigate("/watch", {
            state: {
                queue: ytSongs,
                startIndex: idx < 0 ? 0 : idx,
            },
        })
    };

    const onPlayAll = () => {
        if (!currentVideos.length) return;
        setStartIndex(0);
        setYtOpen(true);
    };

    const onShufflePlay = () => {
        if (!currentVideos.length) return;
        const idx = Math.floor(Math.random() * currentVideos.length);
        setStartIndex(idx);
        setYtOpen(true);
    };

    // render states
    if (loading && !detail.playlist && !err) {
        return (
            <>
                <Navbar />
                <div className="mx-auto mt-10 max-w-7xl px-4 text-white/80">Loading…</div>
            </>
        );
    }

    if (err && !detail.playlist) {
        return (
            <>
                <Navbar />
                <div className="mx-auto mt-10 max-w-7xl px-4 text-sm text-red-300">{err}</div>
            </>
        );
    }

    if (!detail.playlist) {
        return (
            <>
                <Navbar />
                <div className="mx-auto mt-10 max-w-7xl px-4 text-white/80">Playlist not found.</div>
            </>
        );
    }

    // main UI
    return (
        <div className="relative min-h-screen bg-[#0B0B0F] p-4 pb-9 text-white">
            <Navbar />
            <div className="pointer-events-none fixed inset-0 -z-10 [background:radial-gradient(900px_500px_at_50%_-5%,rgba(124,58,237,.18),rgba(2,6,23,0))]" />

            <div className="mx-auto w-full max-w-7xl px-4">
                {/* Header */}
                <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end">
                    <div className="grid h-44 w-44 place-items-center rounded-xl border border-white/10 bg-white/5 md:h-48 md:w-48">
                        <img className="h-16 w-16 opacity-80" src={assets.stack_icon} alt="" />
                    </div>

                    <div className="pb-1">
                        <p className="text-xs uppercase tracking-wide text-white/60">Playlist</p>
                        <h1 className="mb-2 truncate text-4xl font-extrabold md:text-6xl">
                            {detail.playlist.name}
                        </h1>

                        {detail.playlist.description && (
                            <p className="max-w-3xl text-sm text-white/70">{detail.playlist.description}</p>
                        )}

                        <p className="mt-2 flex flex-wrap items-center gap-3 text-xs text-white/60">
                            <span>{currentVideos.length} videos</span>
                            {!!totalDuration && (
                                <span className="inline-flex items-center gap-1">
                                    <Clock size={14} /> {fmtDur(totalDuration)}
                                </span>
                            )}
                            {createdStr && <span>• created {createdStr}</span>}
                            {isOwner && (
                                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] uppercase tracking-wide">
                                    Your playlist
                                </span>
                            )}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {currentVideos.length > 0 && (
                                <>
                                    <button
                                        onClick={onPlayAll}
                                        className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-black hover:bg-white/90"
                                    >
                                        <Play size={16} /> Play
                                    </button>
                                    <button
                                        onClick={onShufflePlay}
                                        className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10"
                                    >
                                        <Shuffle size={16} /> Shuffle
                                    </button>
                                </>
                            )}

                            {isOwner && (
                                <button
                                    onClick={() => setShowAdder((s) => !s)}
                                    className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-black hover:bg-white/90"
                                >
                                    <Plus size={16} /> {showAdder ? "Close Add Videos" : "Add Videos"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Videos table */}
                <section className="mt-8">
                    {currentVideos.length === 0 ? (
                        <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-white/70">
                            {isOwner ? 'No videos yet. Click "Add Videos".' : "No videos in this playlist yet."}
                        </div>
                    ) : (
                        <>
                            {/* desktop header */}
                            <div className="mb-2 hidden grid-cols-[auto_1fr_auto_auto] items-center gap-2 px-4 py-2 text-xs uppercase tracking-wide text-white/50 md:grid">
                                <span>#</span>
                                <span>Title</span>
                                {isOwner && <span className="text-right">Action</span>}
                                <span className="text-right">Duration</span>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
                                {/* desktop rows */}
                                <div className="hidden divide-y divide-white/5 md:block">
                                    {currentVideos.map((item, idx) => (
                                        <div
                                            key={item.id}
                                            className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-2 px-4 py-2"
                                        >
                                            <div className="flex items-center gap-3 text-white/70">
                                                <span className="w-6 text-right text-sm">{idx + 1}</span>
                                                <div
                                                    className="relative h-10 w-16 cursor-pointer overflow-hidden rounded"
                                                    onClick={() => openOverlayAt(item)}
                                                    title="Play video"
                                                >
                                                    <img className="h-full w-full object-cover" src={item.image} alt="" loading="lazy" />
                                                    <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition hover:opacity-100">
                                                        <Youtube size={16} />
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-medium text-white">{item.name}</div>
                                                <div className="truncate text-xs text-white/60">{item.desc || "—"}</div>
                                            </div>
                                            {isOwner && (
                                                <div className="text-right">
                                                    <button
                                                        className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs hover:bg-white/10"
                                                        onClick={() => onRemove(item.id)}
                                                        title="Remove from playlist"
                                                    >
                                                        <Trash2 size={14} /> Remove
                                                    </button>
                                                </div>
                                            )}
                                            <div className="text-right text-sm text-white/70">
                                                {item.duration ? fmtDur(item.duration) : "—"}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* mobile list */}
                                <div className="divide-y divide-white/5 md:hidden">
                                    {currentVideos.map((item) => (
                                        <div key={item.id} className="flex items-center gap-3 p-3">
                                            <div
                                                className="relative h-16 w-24 flex-none cursor-pointer overflow-hidden rounded"
                                                onClick={() => openOverlayAt(item)}
                                                title="Play video"
                                            >
                                                <img className="h-full w-full object-cover" src={item.image} alt="" loading="lazy" />
                                                <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition hover:opacity-100">
                                                    <Youtube size={18} />
                                                </span>
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="truncate text-sm font-medium">{item.name}</div>
                                                <div className="truncate text-[11px] text-white/60">{item.desc || "—"}</div>
                                            </div>
                                            <div className="text-right text-xs text-white/60">
                                                {item.duration ? fmtDur(item.duration) : "—"}
                                            </div>
                                            {isOwner && (
                                                <button
                                                    className="ml-2 inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs hover:bg-white/10"
                                                    onClick={() => onRemove(item.id)}
                                                    title="Remove"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </section>

                {/* Adder panel — owner only (YT only) */}
                {isOwner && showAdder && (
                    <section className="pb-12 pt-8">
                        <div className="mb-3 flex items-end justify-between gap-3">
                            <h3 className="text-xl font-semibold">Add YouTube videos</h3>
                            <label className="relative block min-w-[240px]" aria-label="Search videos to add">
                                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" size={18} />
                                <input
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Search YouTube videos…"
                                    className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-3 outline-none ring-white/40 transition placeholder:text-white/40 focus:border-white/20 focus:ring-2"
                                />
                            </label>
                        </div>

                        <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {ytLibrary.map((v) => {
                                const already = currentVideos.some((cv) => cv.id === v.id);
                                return (
                                    <div key={v.id} className="min-w-[180px] rounded-xl border border-white/10 bg-white/5 p-2">
                                        <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                                            <img className="h-full w-full object-cover" src={v.image} alt="" loading="lazy" />
                                            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] uppercase tracking-wide">
                                                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                                                YouTube
                                            </span>
                                        </div>
                                        <p className="mt-2 truncate text-sm font-semibold">{v.name}</p>
                                        <p className="truncate text-xs text-white/60">{v.desc}</p>
                                        <button
                                            className="mt-2 w-full rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-black hover:bg-white/90 disabled:opacity-50"
                                            disabled={already || loadingAdder}
                                            onClick={() => onAdd(v.id)}
                                        >
                                            {already ? "Added" : "Add"}
                                        </button>
                                    </div>
                                );
                            })}
                            {ytLibrary.length === 0 && (
                                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70">
                                    {loadingAdder ? "Searching…" : "No videos found."}
                                </div>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
};

export default PlaylistPage;
