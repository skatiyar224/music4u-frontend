// src/features/music/pages/ExplorePage.jsx
import React, { useEffect, useMemo, useState, useContext, useRef } from "react";
import Navbar from "../components/Navbar";
import AlbumItem from "../components/AlbumItem";
import {
    listSongs,
    listAlbums,
    listGenres,
    listExplorePlaylists,
    listYoutubeSongs,
} from "@/features/music/lib/api";
import { toPublicUrl } from "@/features/music/lib/media";
import { useNavigate } from "react-router-dom";
import GenreIcon from "../components/icons/GenreIcon";
import { PlayerContext } from "../player/context/PlayerContext";
import {
    Flame,
    ChevronLeft,
    ChevronRight,
    Music2,
    ListMusic,
    Sparkles,
    Youtube,
    Star,
    PlayCircle,
} from "lucide-react";
import { getCurrentUserId } from "@/features/music/lib/session";
import YTOverlayPlayer from "../youtube/YTOverlayPlayer";
import EXPLORE_VIDEO_SECTIONS from "../sections/exploreVideoSections";

/* ================= NORMALIZERS ================= */

const normalizeSong = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || row.artist || "",
    image: toPublicUrl(row.image_path),
});

const normalizeAlbum = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || "",
    image: toPublicUrl(row.image_path),
});

const normalizeYoutubeSong = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || row.artist || "",
    image:
        row.thumb_url ||
        (row.youtube_video_id
            ? `https://img.youtube.com/vi/${row.youtube_video_id}/hqdefault.jpg`
            : ""),
    videoId: row.youtube_video_id,
});

/* ================= UI HELPERS ================= */

const pickRandom = (arr, count = 24) => {
    if (!Array.isArray(arr)) return [];
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
};

const SectionTitle = ({ icon: Icon, title, subtitle, right, loading }) => (
    <div className="mb-3 flex items-end justify-between">
        <div>
            <div className="flex items-center gap-2">
                {Icon && (
                    <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/5">
                        <Icon size={16} />
                    </span>
                )}
                <h2 className="text-xl font-semibold sm:text-2xl">{title}</h2>
            </div>
            {subtitle && <p className="mt-1 text-xs text-white/50">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
            {loading && (
                <span className="h-3 w-3 animate-pulse rounded-full bg-white/50" />
            )}
            {right}
        </div>
    </div>
);

const ScrollButtons = ({ onPrev, onNext }) => (
    <div className="hidden gap-2 md:flex">
        <button
            onClick={onPrev}
            className="rounded-lg border border-white/10 bg-white/5 p-1 hover:bg-white/10"
        >
            <ChevronLeft size={18} />
        </button>
        <button
            onClick={onNext}
            className="rounded-lg border border-white/10 bg-white/5 p-1 hover:bg-white/10"
        >
            <ChevronRight size={18} />
        </button>
    </div>
);

/* ================= YT THUMB CARD (INLINE – EXPLORE ONLY) ================= */

const YTThumbCard = ({ item, onClick }) => (
    <button
        onClick={onClick}
        className="group w-[160px] sm:w-[192px] md:w-[224px] shrink-0 text-left"
        title={item.name}
    >
        <div className="relative h-[90px] sm:h-[108px] md:h-[126px] w-full overflow-hidden rounded-xl border border-white/10 bg-black/40">
            <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/30" />

            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                <span className="rounded-full bg-white/90 p-2 text-black shadow-lg">
                    <PlayCircle className="h-6 w-6" />
                </span>
            </div>
        </div>

        <p className="mt-2 text-sm font-medium leading-snug line-clamp-2">
            {item.name}
        </p>
        {item.desc && (
            <p className="mt-0.5 text-xs text-white/60 line-clamp-1">
                {item.desc}
            </p>
        )}
    </button>
);

/* ================= MAIN ================= */

const ExplorePage = () => {
    const navigate = useNavigate();
    const { pause } = useContext(PlayerContext);

    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");
    const [songs, setSongs] = useState([]);
    const [albums, setAlbums] = useState([]);
    const [genres, setGenres] = useState([]);
    const [explorePlaylists, setExplorePlaylists] = useState([]);
    const [ytSongs, setYtSongs] = useState([]);

    const [ytOpen, setYtOpen] = useState(false);
    const [ytStartIndex, setYtStartIndex] = useState(0);

    const albumsRailRef = useRef(null);
    const videoSectionRefs = useRef({});

    const [exploreSectionVideos, setExploreSectionVideos] = useState({});

    /* ================= DATA LOAD ================= */

    useEffect(() => {
        if (!ytSongs.length || !EXPLORE_VIDEO_SECTIONS.length) return;

        const sectionMap = {};
        EXPLORE_VIDEO_SECTIONS.forEach((section) => {
            sectionMap[section.key] = pickRandom(ytSongs, 24);
        });

        setExploreSectionVideos(sectionMap);
    }, [ytSongs]);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                setLoading(true);
                const uid = getCurrentUserId() || 0;

                const [s, a, g, ex, yt] = await Promise.all([
                    listSongs(""),
                    listAlbums(""),
                    listGenres(),
                    listExplorePlaylists({ userId: uid, limit: 24 }),
                    listYoutubeSongs(""),
                ]);

                if (!mounted) return;

                setSongs((s || []).map(normalizeSong));
                setAlbums((a || []).map(normalizeAlbum));
                setGenres(
                    (g || []).map((row) => ({
                        id: Number(row.id),
                        slug: row.slug,
                        name: row.name,
                        color1: row.color1 || "#3b82f6",
                        color2: row.color2 || "#9333ea",
                        iconUrl: row.icon_path ? toPublicUrl(row.icon_path) : null,
                    }))
                );
                setExplorePlaylists(ex || []);
                setYtSongs((yt || []).map(normalizeYoutubeSong));
            } catch {
                setErr("Failed to load Explore");
            } finally {
                mounted && setLoading(false);
            }
        })();
        return () => (mounted = false);
    }, []);

    const newAlbums = useMemo(() => albums.slice(0, 10), [albums]);
    const videoSongs = useMemo(() => ytSongs.slice(0, 24), [ytSongs]);

    /* ================= HELPERS ================= */

    const scrollByKey = (key, dir = 1) => {
        const el = videoSectionRefs.current[key];
        if (!el) return;
        el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
    };

    const scrollByRef = (ref, dir = 1) => {
        const el = ref.current;
        if (!el) return;
        el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
    };

    const openYoutubeOverlayAt = (song) => {
        try {
            pause?.();
        } catch { }
        const idx = ytSongs.findIndex((x) => x.id === song.id);
        navigate("/watch", {
            state: {
                queue: ytSongs,
                startIndex: idx < 0 ? 0 : idx,
            },
        })
    };

    const renderVideoSection = (section) => {
        const items = exploreSectionVideos[section.key] || [];
        if (!items.length) return null;

        return (
            <section key={section.key}>
                <SectionTitle
                    icon={section.icon}
                    title={section.title}
                    subtitle={section.subtitle}
                    loading={loading}
                    right={
                        <ScrollButtons
                            onPrev={() => scrollByKey(section.key, -1)}
                            onNext={() => scrollByKey(section.key, 1)}
                        />
                    }
                />

                <div
                    ref={(el) => (videoSectionRefs.current[section.key] = el)}
                    className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {items.map((s) => (
                        <YTThumbCard
                            key={`${section.key}-${s.id}`}
                            item={s}
                            onClick={() => openYoutubeOverlayAt(s)}
                        />
                    ))}
                </div>
            </section>
        );
    };

    /* ================= RENDER ================= */

    return (
        <div className="relative min-h-screen text-white">
            <Navbar />

            <div className="mx-auto max-w-7xl px-4 pb-10">
                <main className="mt-8 space-y-12">
                    {/* Genres */}
                    <section>
                        <SectionTitle
                            icon={Music2}
                            title="Browse by Genre"
                            subtitle="Find music by your mood"
                            loading={loading}
                        />
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {genres.map((g) => (
                                <button
                                    key={g.id}
                                    onClick={() => navigate(`/genre/${g.slug}`)}
                                    className="rounded-2xl border border-white/10 p-5 text-left"
                                    style={{
                                        backgroundImage: `linear-gradient(135deg, ${g.color1}, ${g.color2})`,
                                    }}
                                >
                                    {g.iconUrl ? (
                                        <img src={g.iconUrl} alt="" className="h-8 w-8" />
                                    ) : (
                                        <GenreIcon name="Music2" className="h-8 w-8" />
                                    )}
                                    <div className="mt-6 text-xl font-bold">{g.name}</div>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* 🎬 VIDEO SECTIONS */}
                    {EXPLORE_VIDEO_SECTIONS.map(renderVideoSection)}

                    {/* New Albums */}
                    <section>
                        <SectionTitle
                            icon={Flame}
                            title="New Albums"
                            subtitle="Just landed collections"
                            loading={loading}
                            right={
                                <ScrollButtons
                                    onPrev={() => scrollByRef(albumsRailRef, -1)}
                                    onNext={() => scrollByRef(albumsRailRef, 1)}
                                />
                            }
                        />
                        <div
                            ref={albumsRailRef}
                            className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            {newAlbums.map((a) => (
                                <AlbumItem key={a.id} {...a} />
                            ))}
                        </div>
                    </section>

                    {/* Trending Playlists */}
                    <section>
                        <SectionTitle
                            icon={ListMusic}
                            title="Trending Playlists"
                            subtitle="Popular picks from listeners"
                        />
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                            {explorePlaylists.map((p) => (
                                <button
                                    key={p.id}
                                    onClick={() => navigate(`/playlist/${p.id}`)}
                                    className="rounded-xl border border-white/10 bg-white/5 p-3 text-left"
                                >
                                    <p className="font-semibold">{p.name}</p>
                                    {/* <p className="text-xs text-white/60">
                                        {p.song_count || 0} songs
                                    </p> */}
                                </button>
                            ))}
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
};

export default ExplorePage;
