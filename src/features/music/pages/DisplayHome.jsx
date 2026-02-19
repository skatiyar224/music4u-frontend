import React, { useContext, useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import AlbumItem from "../components/AlbumItem";
import SongItem from "../components/SongItem";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/features/auth/context/AuthContext";

import {
    listHomeSections,
    listAlbums,
    listSongs,
    listYoutubeSongs,
    API_BASE,
    getJSON,
} from "@/features/music/lib/api";

import { toPublicUrl } from "@/features/music/lib/media";
import { getCurrentUserId } from "@/features/music/lib/session";
import { PlayerContext } from "../player/context/PlayerContext";

import {
    Sparkles,
    Star,
    ChevronLeft,
    ChevronRight,
    Youtube,
    PlayCircle,
} from "lucide-react";

import YTOverlayPlayer from "../youtube/YTOverlayPlayer";

/* ---------------- normalizers ---------------- */

const normalizeAlbum = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || "",
    image: toPublicUrl(row.image_path),
});

const normalizeSong = (row) => {
    const imgPath =
        row.image_path ??
        row.image_url ??
        row.imageUrl ??
        row.cover ??
        row.image ??
        "";
    return {
        id: Number(row.id),
        name: row.name,
        desc: row.description || row.artist || "",
        image: toPublicUrl(imgPath),
    };
};

const normalizeYoutubeSong = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || row.artist || "",
    image:
        row.thumb_url ||
        `https://img.youtube.com/vi/${row.youtube_video_id}/hqdefault.jpg`,
    videoId: row.youtube_video_id,
});

/* ---------------- recent fetchers ---------------- */

const fetchRecent = async (userId, limit = 12) => {
    const url = new URL(`${API_BASE}/index.php`);
    url.searchParams.set("q", "user.recent.list");
    url.searchParams.set("user_id", String(userId));
    url.searchParams.set("limit", String(limit));
    const data = await getJSON(url.toString());
    return Array.isArray(data?.recent) ? data.recent : [];
};

const fetchRecentYoutube = async (userId, limit = 12) => {
    const url = new URL(`${API_BASE}/index.php`);
    url.searchParams.set("q", "user.yt_recent.list");
    url.searchParams.set("user_id", String(userId));
    url.searchParams.set("limit", String(limit));
    const data = await getJSON(url.toString());
    return Array.isArray(data?.recent) ? data.recent : [];
};

/* ---------------- UI helpers ---------------- */

const pickRandom = (arr, count = 12) => {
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
            {subtitle && (
                <p className="mt-1 text-xs text-white/50">{subtitle}</p>
            )}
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

/* ---------------- YouTube Card ---------------- */

const YTThumbCard = ({ item, onClick }) => (
    <button
        onClick={onClick}
        className="group w-[160px] sm:w-[192px] md:w-[224px] shrink-0 text-left"
        title={item.name}
    >
        {/* Thumbnail */}
        <div className="relative h-[90px] sm:h-[108px] md:h-[126px] w-full overflow-hidden rounded-xl border border-white/10 bg-black/40">
            <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="
          h-full w-full object-cover
          transition-transform duration-300
          group-hover:scale-105
        "
            />

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/0 transition group-hover:bg-black/30" />

            {/* Play icon */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                <span className="rounded-full bg-white/90 p-2 text-black shadow-lg">
                    <PlayCircle className="h-6 w-6" />
                </span>
            </div>
        </div>

        {/* Title */}
        <p className="mt-2 text-sm font-medium leading-snug text-white line-clamp-2">
            {item.name}
        </p>

        {/* Description */}
        {item.desc && (
            <p className="mt-0.5 text-xs text-white/60 line-clamp-1">
                {item.desc}
            </p>
        )}
    </button>
);

/* ================= DISCLAIMER MODAL ================= */

const DisclaimerModal = ({ onClose }) => (
    <div className="fixed inset-0 z-[999] flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
        <div className="max-w-xl w-full rounded-2xl bg-[#0b0d10] border border-white/10 shadow-2xl p-6 text-white">
            <h2 className="text-xl font-bold mb-4">Disclaimer</h2>

            <p className="text-sm text-white/70 space-y-2">
                All information and media on <b>music4u.in</b> are provided in good faith
                for entertainment purposes only.
                <br /><br />
                We do not upload or host copyrighted content. All songs and videos are
                embedded using official YouTube iFrame players.
                <br /><br />
                Ads displayed on embedded videos are controlled by YouTube and the
                copyright owners.
                <br /><br />
                music4u.in does not take responsibility for third-party content accuracy
                or copyright compliance.
            </p>

            <button
                onClick={onClose}
                className="mt-6 w-full rounded-xl py-2.5 font-semibold text-black
        bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 hover:opacity-90"
            >
                I Understand & Continue
            </button>
        </div>
    </div>
);

/* ================= MAIN ================= */

const DisplayHome = () => {
    const { playFromLibrary } = useContext(PlayerContext);

    const [showDisclaimer, setShowDisclaimer] = useState(false);
    const [homeSections, setHomeSections] = useState([]);

    const [albums, setAlbums] = useState([]);
    const [songs, setSongs] = useState([]);
    const [ytSongs, setYtSongs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    const [recent, setRecent] = useState([]);
    const [ytRecent, setYtRecent] = useState([]);
    const [recentLoaded, setRecentLoaded] = useState(false);
    const [ytRecentLoaded, setYtRecentLoaded] = useState(false);

    const [ytOpen, setYtOpen] = useState(false);
    const [ytStartIndex, setYtStartIndex] = useState(0);

    const sectionRefs = useRef({});
    const ytRecentRef = useRef(null);
    const albumRef = useRef(null);

    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    /* -------- data load -------- */

    /* 🔥 SHOW DISCLAIMER ONLY ON FIRST LOGIN */
    useEffect(() => {
        if (localStorage.getItem("show_disclaimer") === "1") {
            setShowDisclaimer(true);
        }
    }, []);

    useEffect(() => {
        listHomeSections()
            .then(setHomeSections)
            .catch(() => setHomeSections([]));
    }, []);

    useEffect(() => {
        let alive = true;

        const loadHome = async () => {
            setLoading(true);
            setErr("");

            const results = await Promise.allSettled([
                listAlbums(""),
                listSongs(""),
                listYoutubeSongs(""),
            ]);

            if (!alive) return;

            const [albRes, songRes, ytRes] = results;

            /* Albums */
            if (albRes.status === "fulfilled") {
                setAlbums(albRes.value.map(normalizeAlbum));
            }

            /* Songs */
            if (songRes.status === "fulfilled") {
                setSongs(songRes.value.map(normalizeSong));
            }

            /* YouTube (NON-CRITICAL) */
            if (ytRes.status === "fulfilled") {
                setYtSongs(ytRes.value.map(normalizeYoutubeSong));
            } else {
                console.warn("YT data skipped (non-critical)");
                setYtSongs([]);
            }

            /* Show error ONLY if core data failed */
            if (
                albRes.status === "rejected" &&
                songRes.status === "rejected"
            ) {
                setErr("Failed to load home data");
            }

            setLoading(false);
        };

        loadHome();
        return () => {
            alive = false;
        };
    }, []);

    /* -------- recent (DO NOT TOUCH) -------- */

    useEffect(() => {
        let m = true;
        (async () => {
            const uid = getCurrentUserId();
            if (!uid) return setRecentLoaded(true);
            const rows = await fetchRecent(uid);
            m && setRecent(rows.map(normalizeSong));
            m && setRecentLoaded(true);
        })();
        return () => (m = false);
    }, []);

    useEffect(() => {
        let m = true;
        (async () => {
            const uid = getCurrentUserId();
            if (!uid) return setYtRecentLoaded(true);
            const rows = await fetchRecentYoutube(uid);
            m && setYtRecent(rows.map(normalizeYoutubeSong));
            m && setYtRecentLoaded(true);
        })();
        return () => (m = false);
    }, []);

    /* -------- helpers -------- */

    const closeDisclaimer = () => {
        localStorage.removeItem("show_disclaimer");
        setShowDisclaimer(false);
    };

    const scrollBy = (key, dir) => {
        const el = sectionRefs.current[key];
        if (!el) return;
        el.scrollBy({
            left: dir * el.clientWidth * 0.9,
            behavior: "smooth",
        });
    };
// -------------------This is for only Loggedin User------------------
    // const openYoutubeOverlayAt = (song) => {
    //     // 🔒 BLOCK GUEST USER
    //     if (!isLoggedIn) {
    //         navigate("/login", { replace: true });
    //         return;
    //     }

    //     const idx = ytSongs.findIndex((s) => s.id === song.id);
    //     navigate("/watch", {
    //         state: {
    //             queue: ytSongs,
    //             startIndex: idx < 0 ? 0 : idx,
    //         },
    //     });
    // };

// --------------------This is for Guest & Loggedin User Both-------------------
    const openYoutubeOverlayAt = (song) => {
        // ✅ Guest bhi play kar sakta hai
        const queue = ytSongs;
        const idx = queue.findIndex((s) => s.id === song.id);

        navigate("/watch", {
            state: {
                queue,
                startIndex: idx < 0 ? 0 : idx,
                isGuest: !isLoggedIn, // 👈 optional (future use)
            },
        });
    };

    /* -------- render -------- */

    return (
        <div className="min-h-screen text-white">
            <Navbar />

            {/* Show The Disclaimer Modal Popup */}
            {showDisclaimer && <DisclaimerModal onClose={closeDisclaimer} />}

            <div className="mx-auto max-w-7xl px-4">
                {/* Header */}
                <header className="pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2 text-sm text-white/70">
                                <Sparkles size={16} />
                                <span>Handpicked for you — dive in</span>
                            </div>
                            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Home</h1>
                        </div>
                    </div>

                    {err && (
                        <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                            {err}
                        </div>
                    )}
                </header>

                <main className="mt-8 space-y-12">

                    {/* Recently Watched */}
                    {ytRecentLoaded && ytRecent.length > 0 && (
                        <section>
                            <SectionTitle
                                icon={Youtube}
                                title="Recently Watched"
                                subtitle="Videos you've played recently"
                                right={
                                    <ScrollButtons
                                        onPrev={() => scrollBy("yt_recent", -1)}
                                        onNext={() => scrollBy("yt_recent", 1)}
                                    />
                                }
                            />

                            <div
                                ref={(el) => (sectionRefs.current["yt_recent"] = el)}
                                className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                            >
                                {ytRecent.map((s) => (
                                    <YTThumbCard
                                        key={s.id}
                                        item={s}
                                        onClick={() => openYoutubeOverlayAt(s)}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Featured Albums */}
                    <section>
                        <SectionTitle
                            icon={Star}
                            title="Featured Chart"
                            subtitle="Trending albums"
                            right={
                                <ScrollButtons
                                    onPrev={() => scrollBy(section.key, -1)}
                                    onNext={() => scrollBy(section.key, 1)}
                                />
                            }
                        />
                        <div className="flex gap-3 overflow-x-auto">
                            {albums.map((a) => (
                                <AlbumItem key={a.id} {...a} />
                            ))}
                        </div>
                    </section>

                    {/* 🔥 ALL SCALABLE SECTIONS */}
                    {homeSections.map(section => (
                        <section key={section.key}>
                            <SectionTitle
                                title={section.title}
                                subtitle={section.subtitle}
                                icon={Youtube}
                                right={
                                    <ScrollButtons
                                        onPrev={() => scrollBy(section.key, -1)}
                                        onNext={() => scrollBy(section.key, 1)}
                                    />
                                }
                            />

                            <div
                                ref={el => (sectionRefs.current[section.key] = el)}
                                className="flex gap-3 overflow-x-auto pb-2"
                            >
                                {section.songs.map(s => (
                                    <YTThumbCard
                                        key={s.id}
                                        item={{
                                            id: s.id,
                                            name: s.name,
                                            desc: s.artist,
                                            image: s.thumb_url,
                                            videoId: s.youtube_video_id
                                        }}
                                        onClick={() => openYoutubeOverlayAt(s)}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </main>
            </div>
        </div>
    );
};

export default DisplayHome;
