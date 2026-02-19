// src/features/music/pages/DisplayAlbum.jsx
import React, { useContext, useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import logo from "../../../assets/logo_music.png"
import { slugify } from "@/utils/slugify";

import {
    listAlbums,
    listYoutubeSongs,
    listAlbumYtVideoIds,
} from "@/features/music/lib/api";
import { toPublicUrl } from "@/features/music/lib/media";
import { PlayerContext } from "../player/context/PlayerContext";

import {
    Youtube,
    Loader2,
    Play,
    Shuffle,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

/* ---------- helpers ---------- */
const normalizeAlbum = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || "",
    image: toPublicUrl(row.image_path),
});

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

const DisplayAlbum = () => {
    const navigate = useNavigate();

    const { pause } = useContext(PlayerContext) ?? {};

    const [album, setAlbum] = useState(null);
    const [loading, setLoading] = useState(true);

    const [ytLoading, setYtLoading] = useState(true);
    const [ytSongs, setYtSongs] = useState([]);

    const ytRailRef = useRef(null);

    const { slug } = useParams();
    const location = useLocation();
    const albumIdFromState = location.state?.albumId || null;
    
    const albumId = Number(albumIdFromState || 0);

    /* ===================== SLUG Generation For Album ===================== */
    useEffect(() => {
        if (albumIdFromState) return;
    if (!slug) return

        (async () => {
            const rows = await listAlbums("");
            const found = rows
                .map(normalizeAlbum)
                .find(a => slugify(a.name) === slug);

            if (found) {
                navigate(`/album/${slug}`, {
                    replace: true,
                    state: { albumId: found.id },
                });
            } else {
                navigate("/404", { replace: true });
            }
        })();
    }, [albumIdFromState, slug]);

    /* ===================== SEO (React 19 SAFE) ===================== */
    useEffect(() => {
        if (!album) return;

        // Title
        document.title = `${album.name} Album Songs & Videos | Music4U`;

        // Meta description
        let meta = document.querySelector("meta[name='description']");
        if (!meta) {
            meta = document.createElement("meta");
            meta.name = "description";
            document.head.appendChild(meta);
        }

        meta.content = album.desc
            ? album.desc.slice(0, 155)
            : `Listen to ${album.name} album songs and videos on Music4U.`;

        // Open Graph (optional but good)
        const setOG = (property, content) => {
            let tag = document.querySelector(`meta[property='${property}']`);
            if (!tag) {
                tag = document.createElement("meta");
                tag.setAttribute("property", property);
                document.head.appendChild(tag);
            }
            tag.content = content;
        };

        setOG("og:title", album.name);
        setOG("og:description", album.desc || "Listen on Music4U");
        setOG("og:image", album.image);
        setOG("og:type", "music.album");
    }, [album]);

    /* ===================== album meta ===================== */
    useEffect(() => {
        let mounted = true;
        (async () => {
            setLoading(true);
            const albumsRows = await listAlbums("");
            if (!mounted) return;

            const meta =
                (albumsRows || [])
                    .map(normalizeAlbum)
                    .find((a) => a.id === albumId) || null;

            setAlbum(meta);
            setLoading(false);
        })();

        return () => {
            mounted = false;
        };
    }, [albumId]);

    /* ===================== youtube videos ===================== */
    useEffect(() => {
        let cancelled = false;
        (async () => {
            setYtLoading(true);

            const mappedIds = await listAlbumYtVideoIds(albumId);
            if (cancelled) return;

            if (mappedIds.length) {
                const all = (await listYoutubeSongs("")) || [];
                const lib = all
                    .map(normalizeYoutubeSong)
                    .filter((r) => r.videoId);

                const byId = new Map(lib.map((x) => [Number(x.id), x]));
                setYtSongs(mappedIds.map((i) => byId.get(Number(i))).filter(Boolean));
            } else {
                const rows = (await listYoutubeSongs(album?.name || "")) || [];
                setYtSongs(rows.map(normalizeYoutubeSong).filter((r) => r.videoId));
            }

            setYtLoading(false);
        })();

        return () => {
            cancelled = true;
        };
    }, [albumId, album?.name]);

    /* ===================== helpers ===================== */
    const scrollBy = (dir = 1) => {
        const el = ytRailRef.current;
        if (!el) return;
        el.scrollBy({ left: el.clientWidth * 0.9 * dir, behavior: "smooth" });
    };

    const openYoutubeOverlayAt = (song) => {
        pause?.();
        const idx = ytSongs.findIndex((x) => x.id === song.id);
        navigate("/watch", {
            state: { queue: ytSongs, startIndex: idx < 0 ? 0 : idx },
        });
    };

    /* ===================== UI ===================== */
    return (
        <>
            <Navbar />

            <main className="mx-auto max-w-7xl px-4 pb-16">
                {/* ================= HEADER ================= */}
                <header className="mt-8 grid gap-6 md:grid-cols-[220px_1fr] lg:grid-cols-[260px_1fr]">
                    <div className="mx-auto md:mx-0">
                        <img
                            src={album?.image || ""}
                            alt={album?.name || "Album cover"}
                            className="aspect-square w-48 rounded-2xl border border-white/10 object-cover shadow-xl md:w-full"
                            loading="lazy"
                        />
                    </div>

                    <div className="flex flex-col justify-end">
                        <p className="text-xs uppercase tracking-widest text-white/50">
                            Album
                        </p>

                        <h1 className="mt-1 text-3xl font-black md:text-5xl lg:text-6xl">
                            {loading ? "Loading…" : album?.name}
                        </h1>

                        {album?.desc && (
                            <p className="mt-3 max-w-3xl text-sm text-white/65 md:text-base">
                                {album.desc}
                            </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/70">
                            <span className="flex items-center gap-0">
                                <img
                                    src={logo}
                                    alt="Music4U logo"
                                    className="h-5 w-5 object-contain"
                                />
                                <strong className="text-white">Music4U</strong>
                            </span>
                            <span aria-hidden>•</span>
                            <strong>{ytSongs.length} Videos</strong>
                        </div>

                        {ytSongs.length > 0 && (
                            <div className="mt-5 flex flex-wrap gap-3">
                                <button
                                    onClick={() => openYoutubeOverlayAt(ytSongs[0])}
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/90"
                                >
                                    <Play size={16} /> Play
                                </button>

                                <button
                                    onClick={() =>
                                        openYoutubeOverlayAt(
                                            ytSongs[Math.floor(Math.random() * ytSongs.length)]
                                        )
                                    }
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
                                >
                                    <Shuffle size={16} /> Shuffle
                                </button>
                            </div>
                        )}
                    </div>
                </header>

                {/* ================= VIDEOS ================= */}
                <section className="mt-12">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-lg font-semibold md:text-xl">
                            <Youtube size={18} />
                            <span>Video Songs</span>
                            {ytLoading && (
                                <Loader2 size={16} className="animate-spin" />
                            )}
                        </div>

                        <div className="hidden gap-2 md:flex">
                            <button
                                aria-label="Scroll left"
                                onClick={() => scrollBy(-1)}
                                className="rounded-lg border border-white/10 bg-white/5 p-2 hover:bg-white/10"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                aria-label="Scroll right"
                                onClick={() => scrollBy(1)}
                                className="rounded-lg border border-white/10 bg-white/5 p-2 hover:bg-white/10"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    {ytLoading ? (
                        <div className="flex gap-4 overflow-hidden">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-56 w-40 rounded-xl bg-white/5 animate-pulse"
                                />
                            ))}
                        </div>
                    ) : ytSongs.length === 0 ? (
                        <p className="text-white/60">
                            No YouTube videos linked to this album.
                        </p>
                    ) : (
                        <div
                            ref={ytRailRef}
                            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {ytSongs.map((s) => (
                                <button
                                    key={s.id}
                                    onClick={() => openYoutubeOverlayAt(s)}
                                    className="group min-w-[14rem] snap-start rounded-2xl border border-white/10 bg-white/5 p-2 transition hover:bg-white/10"
                                >
                                    <div className="relative aspect-video overflow-hidden rounded-xl">
                                        <img
                                            src={s.image}
                                            alt={s.name}
                                            className="h-full w-full object-cover"
                                            loading="lazy"
                                        />
                                        <div className="absolute inset-0 grid place-items-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                                            <Youtube size={26} />
                                        </div>
                                    </div>

                                    <p className="mt-2 truncate text-sm font-semibold">
                                        {s.name}
                                    </p>
                                    <p className="truncate text-xs text-white/60">
                                        {s.desc}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </>
    );
};

export default DisplayAlbum;
