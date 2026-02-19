import React, { useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { usePlaylist } from "../playlists/context/PlaylistContext";
import { useNavigate } from "react-router-dom";
import NewPlaylistModal from "../playlists/components/NewPlaylistModal";
import { Plus, Search } from "lucide-react";
import { useAuth } from "@/features/auth/context/AuthContext";

const norm = (s) => (s || "").toLowerCase().trim();

const LibraryPage = () => {
    const { playlists } = usePlaylist();
    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    const [openCreate, setOpenCreate] = useState(false);
    const [q, setQ] = useState("");
    const [sort, setSort] = useState("name"); // 'name' | 'songs'

    const count = playlists.length;

    const handleCreate = () => {
        if (!isLoggedIn) {
            navigate("/login", { replace: true });
            return;
        }
        setOpenCreate(true);
    };

    const filtered = useMemo(() => {
        const query = norm(q);
        const arr = [...playlists];
        const bySongs = (p) => Number(p.songCount ?? (p.songIds?.length || 0));

        // filter
        const out = query
            ? arr.filter((p) =>
                norm(p.name).includes(query) || norm(p.description || "").includes(query)
            )
            : arr;

        // sort
        out.sort((a, b) => {
            if (sort === "songs") return bySongs(b) - bySongs(a);
            return norm(a.name).localeCompare(norm(b.name));
        });

        return out;
    }, [playlists, q, sort]);

    return (
        <div className="relative min-h-screen bg-[#0B0B0F] text-white p-5 pb-12">
            <Navbar />

            {/* subtle background glow */}
            <div className="pointer-events-none fixed inset-0 -z-10 [background:radial-gradient(900px_500px_at_50%_-5%,rgba(124,58,237,.18),rgba(2,6,23,0))]" />

            <div className="mx-auto w-full max-w-7xl px-4">
                {/* Header */}
                <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Your Library
                            {count > 0 && (
                                <span className="ml-2 align-middle text-base font-normal text-white/60">({count})</span>
                            )}
                        </h1>
                        <p className="mt-1 text-sm text-white/60">Create, manage, and open your playlists.</p>
                    </div>

                    <button
                        onClick={handleCreate}
                        className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-white/90"
                    >
                        <Plus size={18} /> New Playlist
                    </button>
                </div>

                {/* Toolbar */}
                {count > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                        {/* search */}
                        <label className="relative block" aria-label="Search your playlists">
                            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" size={18} />
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search your playlists…"
                                className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-3 outline-none ring-white/40 transition placeholder:text-white/40 focus:border-white/20 focus:ring-2"
                            />
                        </label>

                        {/* sort */}
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-white/60">Sort by</span>
                            <select
                                value={sort}
                                onChange={(e) => setSort(e.target.value)}
                                className="rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-sm hover:bg-white/10"
                            >
                                <option value="name">Name (A→Z)</option>
                                <option value="songs">Songs (High→Low)</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* Empty state */}
                {count === 0 ? (
                    !isLoggedIn ? (
                        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center">
                            <h2 className="text-xl font-semibold">Your library is empty</h2>
                            <p className="mt-1 text-sm text-white/70">
                                Login to create playlists and save your favorite music.
                            </p>
                            <button
                                onClick={() => navigate("/login")}
                                className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/90"
                            >
                                Login to Continue
                            </button>
                        </div>
                    ) : (
                        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                            <h2 className="text-xl font-semibold">Create your first playlist</h2>
                            <p className="mt-1 text-sm text-white/70">
                                It’s easy — we’ll help you get started.
                            </p>
                            <button
                                onClick={handleCreate}
                                className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-white/90"
                            >
                                Create Playlist
                            </button>
                        </div>
                    )
                ) : (
                    /* Grid of playlists + Create tile */
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                        {/* Create tile */}
                        <button
                            onClick={handleCreate}
                            className="group rounded-xl border border-dashed border-white/15 bg-white/5 p-3 text-left transition hover:bg-white/10"
                        >
                            <div className="grid aspect-square w-full place-items-center rounded-lg bg-white/10">
                                <Plus size={28} className="transition group-hover:scale-110" />
                            </div>
                            <p className="mt-2 font-semibold">Create Playlist</p>
                            <p className="text-xs text-white/60">Start a fresh collection</p>
                        </button>

                        {filtered.map((p) => {
                            const songCount = Number(p.songCount ?? (p.songIds?.length || 0));
                            return (
                                <button
                                    key={p.id}
                                    onClick={() => {
                                        if (!isLoggedIn) {
                                            navigate("/login", { replace: true });
                                            return;
                                        }
                                        navigate(`/playlist/${p.id}`);
                                    }}
                                    className="group rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:bg-white/10"
                                    title={p.description || p.name}
                                >
                                    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-white/10">
                                        <div className="grid h-full w-full place-items-center text-3xl font-bold">♫</div>
                                        {/* hover veil */}
                                        <span className="pointer-events-none absolute inset-0 hidden bg-black/30 group-hover:block" />
                                    </div>
                                    <p className="mt-2 truncate text-sm font-semibold">{p.name}</p>
                                    <p className="truncate text-xs text-white/60">{songCount} songs</p>
                                    {p.description && (
                                        <p className="truncate text-xs text-white/60">{p.description}</p>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Create Playlist modal */}
            <NewPlaylistModal open={openCreate} onClose={() => setOpenCreate(false)} />
        </div>
    );
};

export default LibraryPage;
