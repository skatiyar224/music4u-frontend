// src/features/admin/pages/PlaylistMaster.jsx
import React, { useEffect, useMemo, useState } from "react";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    ListMusic,
    Search,
    Filter,
    Trash2,
    X,
    Music2,
    RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const headersAuth = { "X-Admin-Auth": ADMIN_KEY };

// image path -> absolute URL helper (same pattern as Album/Song master)
const imgUrl = (path) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const clean = String(path)
        .replace(/^\/+/, "")
        .replace(/^public\//, "");
    return `${API_BASE}/public/${clean}`.replace(/(?<!:)\/{2,}/g, "/");
};

const PlaylistMaster = () => {
    const [playlistsRaw, setPlaylistsRaw] = useState([]);
    const [loading, setLoading] = useState(false);

    const [q, setQ] = useState("");
    const [sortField, setSortField] = useState("default"); // default | name | songs

    const [active, setActive] = useState(null);        // current playlist (object from backend)
    const [activeSongs, setActiveSongs] = useState([]); // songs inside active playlist
    const [detailLoading, setDetailLoading] = useState(false);

    /* ================== Load playlists from backend ================== */

    const loadPlaylists = async () => {
        setLoading(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            // public playlists explore (global view)
            url.searchParams.set("q", "playlists.explore");
            url.searchParams.set("limit", "100");

            const res = await fetch(url.toString(), {
                headers: headersAuth,
            });
            let data = null;
            try {
                data = await res.json();
            } catch {
                // HTML error page etc.
            }

            if (res.ok && data?.success) {
                const rows = Array.isArray(data.playlists)
                    ? data.playlists.map((p) => ({
                        ...p,
                        id: Number(p.id),
                        user_id: Number(p.user_id || 0),
                        song_count: Number(p.song_count || 0),
                    }))
                    : [];
                setPlaylistsRaw(rows);
            } else {
                toast.error(data?.message || "Failed to load playlists");
            }
        } catch {
            toast.error("Network error while loading playlists");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPlaylists();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* ================== Stats ================== */

    const totalPlaylists = playlistsRaw.length;
    const totalSongsInPlaylists = playlistsRaw.reduce(
        (sum, p) => sum + Number(p.song_count || 0),
        0
    );
    const avgSongs =
        totalPlaylists > 0
            ? Math.round(totalSongsInPlaylists / totalPlaylists)
            : 0;

    /* ================== Search + Sort (client side) ================== */

    const playlists = useMemo(() => {
        let arr = [...playlistsRaw];
        const term = q.trim().toLowerCase();

        if (term) {
            arr = arr.filter((p) =>
                `${p.name} ${p.description || ""}`.toLowerCase().includes(term)
            );
        }

        if (sortField === "name") {
            arr.sort((a, b) =>
                String(a.name || "").localeCompare(String(b.name || ""))
            );
        } else if (sortField === "songs") {
            arr.sort(
                (a, b) =>
                    Number(b.song_count || 0) - Number(a.song_count || 0)
            );
        }
        // default: current order from backend (random/explore)
        return arr;
    }, [playlistsRaw, q, sortField]);

    /* ================== Drawer open / load playlist details ================== */

    const close = () => {
        setActive(null);
        setActiveSongs([]);
        setDetailLoading(false);
    };

    const open = (pl) => {
        setActive(pl);
        setActiveSongs([]);
        setDetailLoading(true);

        const fetchDetails = async () => {
            try {
                const url = new URL(`${API_BASE}/index.php`);
                url.searchParams.set("q", "user.playlist.get");
                url.searchParams.set("playlist_id", String(pl.id));
                url.searchParams.set("user_id", String(pl.user_id || 0));

                const res = await fetch(url.toString(), {
                    headers: headersAuth,
                });
                const data = await res.json();

                if (res.ok && data?.success) {
                    const playlist = data.playlist || {};

                    /* 🔥 MAIN FIX START */
                    let songs = [];

                    // normal song playlists
                    if (Array.isArray(data.songs)) {
                        songs = data.songs.map((s) => ({
                            ...s,
                            id: Number(s.id),
                        }));
                    }

                    // YouTube playlists → convert to song-like objects
                    if (Array.isArray(data.yt_videos)) {
                        const ytAsSongs = data.yt_videos.map((v) => ({
                            id: Number(v.id),
                            name: v.name,
                            artist: v.artist || "YouTube",
                            description: v.description || "",
                            image_path: v.youtube_video_id
                                ? `https://img.youtube.com/vi/${v.youtube_video_id}/hqdefault.jpg`
                                : null,
                        }));
                        songs = [...songs, ...ytAsSongs];
                    }
                    /* 🔥 MAIN FIX END */

                    setActive((prev) => ({
                        ...(prev || {}),
                        ...playlist,
                        id: Number(playlist.id || pl.id),
                        user_id: Number(playlist.user_id ?? pl.user_id ?? 0),
                        song_count: songs.length,
                    }));

                    setActiveSongs(songs);
                } else {
                    toast.error(data?.message || "Failed to load playlist details");
                }
            } catch {
                toast.error("Network error while loading playlist details");
            } finally {
                setDetailLoading(false);
            }
        };

        fetchDetails();
    };

    /* ================== Delete playlist (backend) ================== */

    const deletePlaylist = async (pl) => {
        if (
            !window.confirm(
                "Delete this playlist permanently from backend?"
            )
        )
            return;

        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=user.playlist.delete`,
                {
                    method: "POST",
                    headers: {
                        ...headersAuth,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        user_id: Number(pl.user_id || 0),
                        playlist_id: Number(pl.id),
                    }),
                }
            );
            let data = null;
            try {
                data = await res.json();
            } catch { }

            if (res.ok && data?.success) {
                toast.success("Playlist deleted");
                setPlaylistsRaw((prev) =>
                    prev.filter((x) => Number(x.id) !== Number(pl.id))
                );
                if (active && Number(active.id) === Number(pl.id)) {
                    close();
                }
            } else {
                toast.error(data?.message || "Delete playlist failed");
            }
        } catch {
            toast.error("Network error while deleting playlist");
        }
    };

    /* ================== Remove song from playlist (backend) ================== */

    const removeSong = async (songId) => {
        if (!active) return;
        const playlistId = Number(active.id);
        const ownerUserId = Number(active.user_id || 0);

        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=user.playlist.removeSong`,
                {
                    method: "POST",
                    headers: {
                        ...headersAuth,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        user_id: ownerUserId,
                        playlist_id: playlistId,
                        song_id: Number(songId),
                    }),
                }
            );
            let data = null;
            try {
                data = await res.json();
            } catch { }

            if (res.ok && data?.success) {
                toast.success("Song removed from playlist");
                setActiveSongs((prev) =>
                    prev.filter((s) => Number(s.id) !== Number(songId))
                );
                setPlaylistsRaw((prev) =>
                    prev.map((pl) =>
                        Number(pl.id) === playlistId
                            ? {
                                ...pl,
                                song_count: Math.max(
                                    0,
                                    Number((pl.song_count || 0) - 1)
                                ),
                            }
                            : pl
                    )
                );
            } else {
                toast.error(
                    data?.message ||
                    "Failed to remove song from playlist"
                );
            }
        } catch {
            toast.error("Network error while removing song");
        }
    };

    /* ================== UI ================== */

    return (
        <>
            <Card className="shadow-sm border border-slate-200 bg-white text-slate-900">
                {/* HEADER */}
                <CardHeader className="border-b border-slate-200 pb-4 bg-gradient-to-r from-slate-50 via-white to-slate-50">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-1">
                            <div className="inline-flex items-center gap-2 text-xs text-sky-700 mb-1">
                                <span className="inline-flex h-5 items-center rounded-full bg-sky-50 px-2 border border-sky-200">
                                    <ListMusic className="w-3.5 h-3.5 mr-1" />
                                    Library
                                </span>
                            </div>
                            <CardTitle className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                                Playlist Master
                            </CardTitle>
                            <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                                View user-created playlists from the backend
                                (public explore) and quickly inspect or clean
                                up their tracks.
                            </p>

                            <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 mt-2">
                                <span className="rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5">
                                    Total playlists:{" "}
                                    <span className="font-semibold text-slate-900">
                                        {totalPlaylists}
                                    </span>
                                </span>
                                <span className="rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5">
                                    Total songs mapped:{" "}
                                    <span className="font-semibold text-slate-900">
                                        {totalSongsInPlaylists}
                                    </span>
                                </span>
                                {totalPlaylists > 0 && (
                                    <span className="rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5">
                                        Avg. songs/playlist:{" "}
                                        <span className="font-semibold text-slate-900">
                                            {avgSongs}
                                        </span>
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Search + sort + refresh */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <div className="relative w-full sm:w-60">
                                <Search className="h-4 w-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                                <Input
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Search playlists…"
                                    className="pl-8 bg-white border-slate-300 text-sm text-slate-900"
                                />
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-600">
                                <Filter className="w-3.5 h-3.5" />
                                <select
                                    value={sortField}
                                    onChange={(e) =>
                                        setSortField(e.target.value)
                                    }
                                    className="h-8 rounded-md bg-white border border-slate-300 px-2 text-[11px] text-slate-700"
                                >
                                    <option value="default">
                                        Sort: Backend order
                                    </option>
                                    <option value="name">
                                        Sort: Name (A–Z)
                                    </option>
                                    <option value="songs">
                                        Sort: Songs count
                                    </option>
                                </select>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={loadPlaylists}
                                    disabled={loading}
                                    className="h-8 px-2 bg-white border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    <RefreshCw
                                        className={`w-3.5 h-3.5 mr-1 ${loading ? "animate-spin" : ""
                                            }`}
                                    />
                                    Reload
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardHeader>

                {/* CONTENT */}
                <CardContent className="pt-4">
                    {playlists.length === 0 ? (
                        <div className="text-sm text-slate-500 py-8 text-center">
                            {loading
                                ? "Loading playlists from backend…"
                                : "No playlists found."}
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {playlists.map((p) => (
                                <div
                                    key={p.id}
                                    className="relative rounded-2xl border border-slate-200 bg-slate-50/80 hover:bg-slate-50 transition-colors p-4 flex flex-col gap-2"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <div className="h-9 w-9 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center">
                                                    <ListMusic className="w-4 h-4 text-sky-600" />
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="font-semibold text-sm text-slate-900 truncate">
                                                        {p.name}
                                                    </div>
                                                    {p.description && (
                                                        <div className="text-[11px] text-slate-600 truncate">
                                                            {p.description}
                                                        </div>
                                                    )}
                                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                                        User ID: {p.user_id}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                deletePlaylist(p)
                                            }
                                            className="p-1.5 rounded-md bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600"
                                            title="Delete playlist"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    {/* <div className="mt-1 text-[11px] text-slate-600">
                                        {Number(p.song_count || 0)} song
                                        {Number(p.song_count || 0) === 1
                                            ? ""
                                            : "s"}
                                    </div> */}

                                    <div className="mt-3 flex gap-2">
                                        <Button
                                            size="sm"
                                            className="flex-1 text-xs"
                                            onClick={() => open(p)}
                                        >
                                            Open details
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Drawer-style detail */}
            {active && (
                <div className="fixed inset-0 z-[60]">
                    {/* backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={close}
                    />

                    {/* drawer */}
                    <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white border-l border-slate-200 shadow-2xl flex flex-col text-slate-900">
                        {/* header */}
                        <div className="px-4 sm:px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50">
                            <div className="min-w-0">
                                <div className="text-[11px] uppercase tracking-[0.16em] text-sky-700 mb-1">
                                    Playlist Details
                                </div>
                                <h3 className="text-lg sm:text-xl font-semibold text-slate-900 truncate">
                                    {active.name}
                                </h3>
                                <div className="flex flex-wrap gap-2 mt-1 text-[11px] text-slate-600">
                                    {active.description && (
                                        <span className="truncate max-w-xs">
                                            {active.description}
                                        </span>
                                    )}
                                    <span className="rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5">
                                        User ID:{" "}
                                        <span className="font-semibold text-slate-900">
                                            {active.user_id}
                                        </span>
                                    </span>
                                    <span className="rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5">
                                        {detailLoading
                                            ? "Loading songs…"
                                            : `${activeSongs.length} song${activeSongs.length === 1
                                                ? ""
                                                : "s"
                                            }`}
                                    </span>
                                </div>
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={close}
                                className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                            >
                                <X className="w-4 h-4 mr-1" /> Close
                            </Button>
                        </div>

                        {/* content */}
                        <div className="flex-1 overflow-auto px-3 sm:px-4 py-4">
                            {detailLoading ? (
                                <div className="text-sm text-slate-500 pt-4 text-center">
                                    Loading songs from backend…
                                </div>
                            ) : activeSongs.length === 0 ? (
                                <div className="text-sm text-slate-500 pt-4 text-center">
                                    No songs in this playlist.
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                                    <div className="grid grid-cols-[auto_1fr_auto] gap-2 px-3 py-2 text-[11px] text-slate-600 border-b border-slate-200 bg-slate-50">
                                        <div>#</div>
                                        <div>Track</div>
                                        <div className="text-right pr-1">
                                            Actions
                                        </div>
                                    </div>

                                    <div className="divide-y divide-slate-200">
                                        {activeSongs.map((s, idx) => (
                                            <div
                                                key={s.id}
                                                className="grid grid-cols-[auto_1fr_auto] gap-2 items-center px-3 py-2 text-xs sm:text-[13px] text-slate-800 hover:bg-slate-50"
                                            >
                                                <div className="text-slate-500 w-6">
                                                    {idx + 1}
                                                </div>

                                                <div className="flex items-center gap-2 min-w-0">
                                                    <div className="h-9 w-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                                                        {s.image_path ? (
                                                            <img
                                                                className="w-full h-full object-cover"
                                                                src={imgUrl(
                                                                    s.image_path
                                                                )}
                                                                alt=""
                                                            />
                                                        ) : (
                                                            <Music2 className="w-4 h-4 text-slate-400" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="truncate font-medium text-slate-900">
                                                            {s.name ||
                                                                `Song #${s.id}`}
                                                        </div>
                                                        <div className="truncate text-[11px] text-slate-500">
                                                            {s.artist ||
                                                                s.description ||
                                                                "Track"}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex justify-end">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        className="h-7 px-2 text-[11px] bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                                                        onClick={() =>
                                                            removeSong(s.id)
                                                        }
                                                    >
                                                        Remove
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default PlaylistMaster;
