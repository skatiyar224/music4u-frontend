import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
    Music2,
    RefreshCw,
    Search,
    Tag,
    Filter,
    ArrowUpDown,
} from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;

// ✅ align with AlbumMaster (helps CORS + any backend allowlist)
const headersAuth = { "X-Admin-Auth": ADMIN_KEY };

const slugify = (s = "") =>
    s.toString()
        .toLowerCase()
        .trim()
        .replace(/[\s_]+/g, "-")
        .replace(/[^a-z0-9\-]/g, "")
        .replace(/\-+/g, "-");

// Works for "uploads/…", "public/uploads/…", absolute URLs
const imgUrl = (path) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const clean = String(path).replace(/^\/+/, "").replace(/^public\//, "");
    return `${API_BASE}/public/${clean}`.replace(/(?<!:)\/{2,}/g, "/");
};

// date parser for filters
const parseRowDate = (row) => {
    const raw =
        row.created_at ||
        row.created_on ||
        row.created ||
        row.added_on ||
        row.date ||
        null;
    if (!raw) return null;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return null;
    return d;
};

const statusPill = (active) => (
    <span
        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${Number(active) === 1
            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
            : "bg-slate-100 text-slate-700 ring-slate-500/20"
            }`}
    >
        {Number(active) === 1 ? "Active" : "Inactive"}
    </span>
);

/* ================== New / Edit Genre Modal ================== */
function NewGenreModal({ open, onClose, initial, onSubmit, saving }) {
    const isEdit = Boolean(initial?.id);
    const [name, setName] = useState(initial?.name || "");
    const [slug, setSlug] = useState(initial?.slug || "");
    const [color1, setColor1] = useState(initial?.color1 || "#1DB954");
    const [color2, setColor2] = useState(initial?.color2 || "#009245");
    const [isActive, setIsActive] = useState(
        initial?.is_active === 0 ? false : true
    );

    useEffect(() => {
        if (open) {
            setName(initial?.name || "");
            setSlug(initial?.slug || "");
            setColor1(initial?.color1 || "#1DB954");
            setColor2(initial?.color2 || "#009245");
            setIsActive(initial?.is_active === 0 ? false : true);
        }
    }, [open, initial]);

    if (!open) return null;

    const submit = (e) => {
        e.preventDefault();
        onSubmit({
            id: initial?.id,
            name,
            slug: slug || slugify(name),
            color1,
            color2,
            is_active: isActive ? 1 : 0,
        });
    };

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/60 backdrop-blur-sm">
            <form
                onSubmit={submit}
                className="w-full max-w-md rounded-2xl bg-white text-slate-900 border border-slate-200 overflow-hidden shadow-2xl"
            >
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                        <Tag className="w-5 h-5 text-sky-600" />
                        {isEdit ? "Edit Genre" : "New Genre"}
                    </h3>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Close
                    </Button>
                </div>

                <div className="px-5 py-5 space-y-4">
                    <div>
                        <label className="block text-sm mb-1 text-slate-700">
                            Name *
                        </label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="Genre name"
                            className="bg-white border-slate-300 text-slate-900"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-1 text-slate-700">
                            Slug{" "}
                            <span className="text-xs text-slate-400">
                                (auto from name if empty)
                            </span>
                        </label>
                        <Input
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            placeholder="e.g. chill-beats"
                            className="bg-white border-slate-300 text-slate-900"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm mb-1 text-slate-700">
                                Color 1
                            </label>
                            <input
                                type="color"
                                value={color1}
                                onChange={(e) => setColor1(e.target.value)}
                                className="w-full h-10 rounded cursor-pointer bg-transparent border border-slate-300"
                            />
                        </div>
                        <div>
                            <label className="block text-sm mb-1 text-slate-700">
                                Color 2
                            </label>
                            <input
                                type="color"
                                value={color2}
                                onChange={(e) => setColor2(e.target.value)}
                                className="w-full h-10 rounded cursor-pointer bg-transparent border border-slate-300"
                            />
                        </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            className="accent-sky-500"
                        />
                        <span>Active</span>
                    </label>
                </div>

                <div className="px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2 bg-slate-50">
                    <Button
                        type="button"
                        onClick={onClose}
                        variant="outline"
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Saving…" : isEdit ? "Save changes" : "Create"}
                    </Button>
                </div>
            </form>
        </div>
    );
}

/* ================== Manage Songs in Genre ================== */
function ManageYtVideosModal({ open, onClose, genre, onSaved }) {
    const [q, setQ] = useState("");
    const [allYt, setAllYt] = useState([]);
    const [selected, setSelected] = useState(new Set());
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open || !genre?.id) return;

        let cancelled = false;
        const load = async () => {
            setLoading(true);
            try {
                // 1) list all YT songs (admin.yt_songs.list)
                const r1 = await fetch(`${API_BASE}/index.php?q=admin.yt_songs.list`, {
                    headers: headersAuth
                });
                let d1 = null;
                try { d1 = await r1.json(); } catch { }

                // 2) current genre → yt ids (admin.genre.getYtVideos&genre_id=..)
                const r2 = await fetch(
                    `${API_BASE}/index.php?q=admin.genre.getYtVideos&genre_id=${Number(genre.id)}`,
                    { headers: headersAuth }
                );
                let d2 = null;
                try { d2 = await r2.json(); } catch { }

                if (cancelled) return;

                if (r1.ok && d1?.success) {
                    const rows = (d1.songs || []).map(s => ({
                        ...s,
                        id: Number(s.id),
                        name: s.name,
                        image_path: s.image_path || s.thumb_url || null,
                        youtube_video_id:
                            s.youtube_video_id || s.yt_video_id || s.videoId || null,
                        is_active: Number(s.is_active ?? 1)
                    })).filter(x => x.is_active === 1 && x.youtube_video_id);
                    setAllYt(rows);
                } else {
                    toast.error(d1?.message || "Failed to load YouTube library");
                }

                if (r2.ok && d2?.success) {
                    setSelected(new Set((d2.yt_song_ids || []).map(Number)));
                } else if (!r2.ok) {
                    toast.error(d2?.message || "Failed to load genre YT videos");
                }
            } catch {
                if (!cancelled) toast.error("Network error");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();
        return () => { cancelled = true; };
    }, [open, genre?.id]);

    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        if (!term) return allYt;
        return allYt.filter(s =>
            `${s.name || ""}`.toLowerCase().includes(term)
        );
    }, [allYt, q]);

    const toggle = (id) => {
        const key = Number(id);
        const next = new Set(selected);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        setSelected(next);
    };

    const save = async () => {
        setSaving(true);
        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.genre.assignYtVideos`,
                {
                    method: "POST",
                    headers: { ...headersAuth, "Content-Type": "application/json" },
                    body: JSON.stringify({
                        genre_id: Number(genre.id),
                        yt_song_ids: Array.from(selected).map(Number),
                    }),
                }
            );
            let data = null;
            try { data = await res.json(); } catch { }
            if (res.ok && data?.success) {
                toast.success("Genre videos updated");
                onSaved?.(selected.size);
                onClose();
            } else {
                toast.error(data?.message || "Save failed");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setSaving(false);
        }
    };

    if (!open || !genre?.id) return null;

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-3xl rounded-2xl bg-white text-slate-900 border border-slate-200 overflow-hidden shadow-2xl">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
                    <div>
                        <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                            <Music2 className="w-5 h-5 text-sky-600" />
                            Manage YouTube Videos — {genre.name}
                        </h3>
                        <div className="text-slate-500 text-xs">
                            Selected: {selected.size}
                        </div>
                    </div>
                    <Button
                        onClick={onClose}
                        variant="outline"
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Close
                    </Button>
                </div>

                <div className="px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-3 border-b border-slate-200">
                    <div className="relative flex-1">
                        <Search className="h-4 w-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                        <Input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search YouTube library…"
                            className="pl-8 bg-white border-slate-300 text-sm text-slate-900"
                        />
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500">
                        {filtered.length} video(s) listed
                    </div>
                </div>

                <div className="px-5 pb-5 max-h-[60vh] overflow-y-auto">
                    {loading ? (
                        <div className="text-slate-500 text-sm">Loading…</div>
                    ) : filtered.length ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {filtered.map((s) => (
                                <label
                                    key={s.id}
                                    className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 cursor-pointer"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selected.has(Number(s.id))}
                                        onChange={() => toggle(s.id)}
                                        className="accent-sky-500"
                                    />
                                    <div className="w-10 h-10 rounded-md overflow-hidden bg-slate-100 grid place-items-center">
                                        {s.image_path ? (
                                            <img
                                                src={imgUrl(s.image_path)}
                                                alt=""
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <Music2 className="w-4 h-4 text-slate-400" />
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="truncate font-medium text-sm text-slate-900">
                                            {s.name}
                                        </div>
                                        <div className="truncate text-[11px] text-slate-500">
                                            {s.youtube_video_id}
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    ) : (
                        <div className="text-slate-500 text-sm">No videos found.</div>
                    )}
                </div>

                <div className="px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2 bg-slate-50">
                    <Button
                        onClick={onClose}
                        variant="outline"
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Cancel
                    </Button>
                    <Button onClick={save} disabled={saving}>
                        {saving ? "Saving…" : "Save"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

/* ================== Page: GenreMaster ================== */
export default function GenreMaster() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [q, setQ] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);

    const [manageOpen, setManageOpen] = useState(false);
    const [activeGenre, setActiveGenre] = useState(null);

    const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [sortField, setSortField] = useState("created_at"); // created_at | name | songs | status
    const [sortDir, setSortDir] = useState("desc");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [saving, setSaving] = useState(false); // for NewGenreModal

    const load = async () => {
        setLoading(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            url.searchParams.set("q", "admin.genres.list");
            if (q.trim()) url.searchParams.set("qtext", q.trim());
            const res = await fetch(url.toString(), { headers: headersAuth });
            let data = null;
            try {
                data = await res.json();
            } catch { }
            if (res.ok && data?.success) {
                setRows(Array.isArray(data.genres) ? data.genres : []);
            } else {
                toast.error(data?.message || "Failed to load genres");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const totalGenres = rows.length;
    const totalActive = useMemo(
        () => rows.filter((g) => Number(g.is_active ?? 1) === 1).length,
        [rows]
    );

    // FILTERED
    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        const fromDate = dateFrom ? new Date(dateFrom) : null;
        const toDate = dateTo ? new Date(dateTo) : null;

        return rows.filter((g) => {
            // search
            if (term) {
                const hay = `${g.name} ${g.slug || ""}`.toLowerCase();
                if (!hay.includes(term)) return false;
            }

            // status
            const activeBool = Number(g.is_active ?? 1) === 1;
            if (statusFilter === "active" && !activeBool) return false;
            if (statusFilter === "inactive" && activeBool) return false;

            // date
            if (fromDate || toDate) {
                const d = parseRowDate(g);
                if (!d) return true;
                if (fromDate && d < fromDate) return false;
                if (toDate) {
                    const end = new Date(toDate);
                    end.setHours(23, 59, 59, 999);
                    if (d > end) return false;
                }
            }

            return true;
        });
    }, [rows, q, statusFilter, dateFrom, dateTo]);

    // SORTED
    const sorted = useMemo(() => {
        const copy = [...filtered];
        copy.sort((a, b) => {
            const dir = sortDir === "asc" ? 1 : -1;

            if (sortField === "name") {
                return (
                    String(a.name || "").localeCompare(
                        String(b.name || "")
                    ) * dir
                );
            }
            if (sortField === "songs") {
                const av = Number(a.song_count || 0);
                const bv = Number(b.song_count || 0);
                return (av - bv) * dir;
            }
            if (sortField === "status") {
                const av = Number(a.is_active ?? 1);
                const bv = Number(b.is_active ?? 1);
                return (av - bv) * dir;
            }

            // default: created_at / id
            const da = parseRowDate(a);
            const db = parseRowDate(b);
            if (da && db) return (da.getTime() - db.getTime()) * dir;
            if (da && !db) return -1 * dir;
            if (!da && db) return 1 * dir;
            return (Number(a.id || 0) - Number(b.id || 0)) * dir;
        });
        return copy;
    }, [filtered, sortField, sortDir]);

    // PAGINATION
    const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize) || 1);

    useEffect(() => {
        if (page > pageCount) {
            setPage(pageCount);
        }
    }, [page, pageCount]);

    const paginated = useMemo(() => {
        const start = (page - 1) * pageSize;
        return sorted.slice(start, start + pageSize);
    }, [sorted, page, pageSize]);

    const handleSubmit = async (payload) => {
        setSaving(true);
        try {
            const fd = new FormData();
            if (payload.id) fd.append("id", payload.id);
            fd.append("name", payload.name);
            if (payload.slug) fd.append("slug", payload.slug);
            if (payload.color1) fd.append("color1", payload.color1);
            if (payload.color2) fd.append("color2", payload.color2);
            fd.append("is_active", payload.is_active ?? 1);

            const route = payload.id
                ? "admin.genre.update"
                : "admin.genre.create";
            const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });
            let data = null;
            try {
                data = await res.json();
            } catch { }
            if (res.ok && data?.success) {
                toast.success(payload.id ? "Genre updated" : "Genre created");
                setOpenForm(false);
                setEditing(null);
                await load();
            } else {
                toast.error(data?.message || "Save failed");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async (id) => {
        if (!window.confirm("Delete this genre permanently?")) return;
        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.genre.delete`,
                {
                    method: "POST",
                    headers: {
                        ...headersAuth,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ id }),
                }
            );
            let data = null;
            try {
                data = await res.json();
            } catch { }
            if (res.ok && data?.success) {
                toast.success("Genre deleted");
                setRows((prev) => prev.filter((x) => x.id !== id));
            } else {
                toast.error(data?.message || "Delete failed");
            }
        } catch {
            toast.error("Network error");
        }
    };

    const toggleSort = (field) => {
        if (sortField === field) {
            setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
        } else {
            setSortField(field);
            setSortDir(field === "name" ? "asc" : "desc");
        }
    };

    return (
        <Card className="shadow-sm border border-slate-200 bg-white text-slate-900">
            {/* HEADER */}
            <CardHeader className="flex flex-col gap-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Tag className="w-5 h-5 text-sky-600" />
                            <CardTitle className="text-xl font-semibold tracking-tight text-slate-900">
                                Genre Master
                            </CardTitle>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600">
                            Create genres, manage colors and assign songs.
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Total:{" "}
                                <span className="font-semibold text-slate-900">
                                    {totalGenres}
                                </span>
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 border border-emerald-200 text-emerald-700">
                                Active:{" "}
                                <span className="font-semibold text-emerald-800">
                                    {totalActive}
                                </span>
                            </span>
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Showing:{" "}
                                <span className="font-semibold text-slate-900">
                                    {paginated.length}/{sorted.length}
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col items-stretch sm:flex-row sm:items-center gap-2 sm:gap-3">
                        {/* Search */}
                        <div className="relative w-full sm:w-64">
                            <Search className="h-4 w-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                            <Input
                                value={q}
                                onChange={(e) => {
                                    setQ(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search genres…"
                                className="pl-8 bg-white border-slate-300 text-slate-900 text-sm"
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={load}
                                disabled={loading}
                                className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                title="Refresh"
                            >
                                <RefreshCw
                                    className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""
                                        }`}
                                />
                                Refresh
                            </Button>

                            <Button
                                onClick={() => {
                                    setEditing(null);
                                    setOpenForm(true);
                                }}
                            >
                                + New Genre
                            </Button>
                        </div>
                    </div>
                </div>

                {/* FILTER BAR */}
                <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pt-3 border-t border-slate-200">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                            <Filter className="w-3 h-3" />
                            Filters:
                        </span>

                        {/* Status filter pills */}
                        <div className="flex gap-1.5 text-xs">
                            <button
                                onClick={() => {
                                    setStatusFilter("all");
                                    setPage(1);
                                }}
                                className={`rounded-full px-3 py-1 border text-xs ${statusFilter === "all"
                                    ? "bg-slate-900 text-white border-slate-900"
                                    : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                                    }`}
                            >
                                All
                            </button>
                            <button
                                onClick={() => {
                                    setStatusFilter("active");
                                    setPage(1);
                                }}
                                className={`rounded-full px-3 py-1 border text-xs ${statusFilter === "active"
                                    ? "bg-emerald-500 text-white border-emerald-500"
                                    : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                                    }`}
                            >
                                Active
                            </button>
                            <button
                                onClick={() => {
                                    setStatusFilter("inactive");
                                    setPage(1);
                                }}
                                className={`rounded-full px-3 py-1 border text-xs ${statusFilter === "inactive"
                                    ? "bg-rose-500 text-white border-rose-500"
                                    : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"
                                    }`}
                            >
                                Inactive
                            </button>
                        </div>

                        {/* Date range filter */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-slate-600 ml-1">Date:</span>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => {
                                    setDateFrom(e.target.value);
                                    setPage(1);
                                }}
                                className="h-8 w-32 bg-white border-slate-300 text-xs"
                            />
                            <span className="text-slate-500">to</span>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => {
                                    setDateTo(e.target.value);
                                    setPage(1);
                                }}
                                className="h-8 w-32 bg-white border-slate-300 text-xs"
                            />
                        </div>

                        <Button
                            type="button"
                            variant="ghost"
                            className="text-xs text-sky-600 hover:text-sky-700 px-2"
                            onClick={() => {
                                setStatusFilter("all");
                                setDateFrom("");
                                setDateTo("");
                                setPage(1);
                            }}
                        >
                            Clear filters
                        </Button>
                    </div>

                    {/* Sort + page size */}
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="flex items-center gap-1">
                            <span className="text-slate-600">Sort by</span>
                            <select
                                value={sortField}
                                onChange={(e) => {
                                    setSortField(e.target.value);
                                    setSortDir(
                                        e.target.value === "name"
                                            ? "asc"
                                            : "desc"
                                    );
                                }}
                                className="h-8 rounded-md bg-white border border-slate-300 px-2 text-xs text-slate-700"
                            >
                                <option value="created_at">Newest</option>
                                <option value="name">Name</option>
                                <option value="songs">Songs count</option>
                                <option value="status">Status</option>
                            </select>
                            <button
                                type="button"
                                onClick={() =>
                                    setSortDir((prev) =>
                                        prev === "asc" ? "desc" : "asc"
                                    )
                                }
                                className="h-8 w-8 inline-flex items-center justify-center rounded-md bg-white border border-slate-300"
                                title="Toggle sort direction"
                            >
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
                            </button>
                        </div>

                        <div className="flex items-center gap-1">
                            <span className="text-slate-600">Rows</span>
                            <select
                                value={pageSize}
                                onChange={(e) => {
                                    setPageSize(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-8 rounded-md bg-white border border-slate-300 px-2 text-xs text-slate-700"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                    </div>
                </div>
            </CardHeader>

            {/* TABLE */}
            <CardContent className="overflow-x-auto p-0">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="text-left text-xs text-slate-500 font-medium px-4 py-2 w-14">
                                #
                            </th>
                            <th className="text-left text-xs text-slate-500 font-medium px-4 py-2">
                                Name
                            </th>
                            <th
                                className="text-left text-xs text-slate-500 font-medium px-4 py-2 cursor-pointer select-none"
                                onClick={() => toggleSort("name")}
                            >
                                <span className="inline-flex items-center gap-1">
                                    Slug
                                    <ArrowUpDown className="w-3 h-3" />
                                </span>
                            </th>
                            <th
                                className="text-left text-xs text-slate-500 font-medium px-4 py-2 cursor-pointer select-none w-24"
                                onClick={() => toggleSort("songs")}
                            >
                                <span className="inline-flex items-center gap-1">
                                    YT Videos
                                    <ArrowUpDown className="w-3 h-3" />
                                </span>
                            </th>
                            <th
                                className="text-left text-xs text-slate-500 font-medium px-4 py-2 cursor-pointer select-none w-32"
                                onClick={() => toggleSort("status")}
                            >
                                <span className="inline-flex items-center gap-1">
                                    Status
                                    <ArrowUpDown className="w-3 h-3" />
                                </span>
                            </th>
                            <th className="text-left text-xs text-slate-500 font-medium px-4 py-2 w-52">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginated.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="text-center text-slate-500 py-8 text-sm"
                                >
                                    No genres found with current filters.
                                </td>
                            </tr>
                        )}

                        {paginated.map((g, idx) => (
                            <tr
                                key={g.id}
                                className="border-b border-slate-100 hover:bg-slate-50"
                            >
                                <td className="px-4 py-3 text-xs text-slate-500">
                                    {(page - 1) * pageSize + idx + 1}
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div
                                            className="w-9 h-9 rounded-md border border-slate-200"
                                            style={{
                                                backgroundImage: `linear-gradient(135deg, ${g.color1 || "#1DB954"
                                                    }, ${g.color2 || "#009245"})`,
                                            }}
                                            title={`${g.color1 || ""} → ${g.color2 || ""
                                                }`}
                                        />
                                        <div className="min-w-0">
                                            <div className="font-medium truncate text-sm text-slate-900">
                                                {g.name}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-xs text-slate-600 truncate max-w-[200px]">
                                    {g.slug}
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-800">
                                    {Number(g.yt_count || 0)}
                                </td>
                                <td className="px-4 py-3">
                                    {statusPill(g.is_active)}
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                            onClick={() => {
                                                setEditing(g);
                                                setOpenForm(true);
                                            }}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                setActiveGenre(g);
                                                setManageOpen(true);
                                            }}
                                            disabled={!g?.id}
                                        >
                                            Manage Videos
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                                            onClick={() => onDelete(g.id)}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </CardContent>

            {/* PAGINATION FOOTER */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-4 py-3 border-t border-slate-200 bg-slate-50 text-xs text-slate-600">
                <div>
                    Page{" "}
                    <span className="font-semibold text-slate-900">
                        {page}/{pageCount}
                    </span>{" "}
                    • Total{" "}
                    <span className="font-semibold text-slate-900">
                        {sorted.length}
                    </span>{" "}
                    filtered
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page === 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Prev
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= pageCount}
                        onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Next
                    </Button>
                </div>
            </div>

            {/* Modals */}
            <NewGenreModal
                open={openForm}
                onClose={() => {
                    setOpenForm(false);
                    setEditing(null);
                }}
                initial={editing}
                onSubmit={handleSubmit}
                saving={saving}
            />

            <ManageYtVideosModal
                open={manageOpen}
                onClose={() => {
                    setManageOpen(false);
                    setActiveGenre(null);
                }}
                genre={activeGenre}
                onSaved={async () => { await load(); }}
            />
        </Card>
    );
}
