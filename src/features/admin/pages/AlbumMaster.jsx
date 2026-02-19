import React, { useEffect, useMemo, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableCell,
    TableHead,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Search,
    Library,
    Music2,
    ArrowUpDown,
    Filter,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL; 
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;

// ✅ backend header casing aligned
const headersAuth = { "X-Admin-Auth": ADMIN_KEY };

const pill = (active) => (
    <span
        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${Number(active) === 1
            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
            : "bg-slate-100 text-slate-700 ring-slate-500/20"
            }`}
    >
        {Number(active) === 1 ? "Active" : "Inactive"}
    </span>
);

// Works for "uploads/…", "public/uploads/…", absolute URLs
const imgUrl = (path) => {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const clean = String(path).replace(/^\/+/, "").replace(/^public\//, "");
    return `${API_BASE}/public/${clean}`.replace(/(?<!:)\/{2,}/g, "/");
};

// common date parser (same idea as SongMaster)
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

/* ================== Add/Edit Album ================== */
function AlbumFormModal({ open, onClose, initial, onSubmit, saving }) {
    const isEdit = Boolean(initial?.id);
    const [name, setName] = useState(initial?.name || "");
    const [description, setDescription] = useState(initial?.description || "");
    const [isActive, setIsActive] = useState(
        initial?.is_active === 0 ? false : true
    );
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(
        initial?.cover_path ? imgUrl(initial.cover_path) : ""
    );

    useEffect(() => {
        if (!open) return;
        setName(initial?.name || "");
        setDescription(initial?.description || "");
        setIsActive(initial?.is_active === 0 ? false : true);
        setImage(null);
        setPreview(initial?.cover_path ? imgUrl(initial.cover_path) : "");
    }, [open, initial]);

    if (!open) return null;

    const onPickImage = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setImage(f);
        setPreview(URL.createObjectURL(f));
    };

    const submit = (e) => {
        e.preventDefault();
        onSubmit({
            id: initial?.id,
            name,
            description,
            is_active: isActive ? 1 : 0,
            image,
        });
    };

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/60 backdrop-blur-sm">
            <form
                onSubmit={submit}
                className="w-full max-w-xl rounded-2xl bg-white text-slate-900 border border-slate-200 overflow-hidden shadow-2xl"
            >
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                        <Library className="w-5 h-5 text-sky-600" />
                        {isEdit ? "Edit Album" : "Add New Album"}
                    </h3>
                    <Button
                        variant="outline"
                        type="button"
                        onClick={onClose}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Close
                    </Button>
                </div>

                <div className="px-5 py-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-4">
                        <div>
                            <Label
                                htmlFor="album-name"
                                className="text-sm text-slate-700"
                            >
                                Album Name *
                            </Label>
                            <Input
                                id="album-name"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Album title"
                                className="mt-1 bg-white border-slate-300 text-slate-900"
                            />
                        </div>
                        <div>
                            <Label
                                htmlFor="album-desc"
                                className="text-sm text-slate-700"
                            >
                                Description
                            </Label>
                            <textarea
                                id="album-desc"
                                rows={3}
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                className="mt-1 w-full rounded-md bg-white border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-sky-100 focus:border-sky-400"
                                placeholder="Short description"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Checkbox
                                id="album-active"
                                checked={isActive}
                                onCheckedChange={(v) =>
                                    setIsActive(Boolean(v))
                                }
                            />
                            <Label
                                htmlFor="album-active"
                                className="text-sm text-slate-700"
                            >
                                Active
                            </Label>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Label className="text-sm text-slate-700">
                            Cover Image (jpg/png/webp)
                        </Label>
                        <div className="flex items-start gap-3">
                            <div className="w-24 h-24 rounded bg-slate-100 border border-slate-200 overflow-hidden grid place-items-center">
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt=""
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Library className="w-6 h-6 text-slate-400" />
                                )}
                            </div>
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                onChange={onPickImage}
                                className="text-xs sm:text-sm text-slate-700"
                            />
                        </div>
                    </div>
                </div>

                <div className="px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2 bg-slate-50">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving
                            ? "Saving…"
                            : isEdit
                                ? "Save Changes"
                                : "Create Album"}
                    </Button>
                </div>
            </form>
        </div>
    );
}

/* ================== Manage YT Videos in Album ================== */
function ManageYTVideosModal({ open, onClose, album, onSave }) {
    const [allVideos, setAllVideos] = useState([]);
    const [selected, setSelected] = useState(new Set());
    const [q, setQ] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open || !album?.id) return;

        let cancelled = false;
        (async () => {
            setLoading(true);
            try {
                // 1) All YT videos
                const r1 = await fetch(`${API_BASE}/index.php?q=admin.yt_songs.list`, {
                    headers: headersAuth,
                });
                let d1 = null;
                try { d1 = await r1.json(); } catch { }

                // 2) Currently attached videos for this album
                const r2 = await fetch(
                    `${API_BASE}/index.php?q=admin.album.getYtVideos&album_id=${Number(album.id)}`,
                    { headers: headersAuth }
                );
                let d2 = null;
                try { d2 = await r2.json(); } catch { }

                if (!cancelled) {
                    if (r1.ok && d1?.success) {
                        const rows = (d1.songs || d1.items || []).map((v) => ({
                            id: Number(v.id),
                            name: v.name,
                            artist: v.artist || v.channel || "",
                            thumb_url:
                                v.thumb_url ||
                                v.image_url ||
                                (v.youtube_video_id
                                    ? `https://img.youtube.com/vi/${v.youtube_video_id}/hqdefault.jpg`
                                    : ""),
                        }));
                        setAllVideos(rows);
                    } else {
                        toast.error(d1?.message || "Failed to load YouTube videos");
                    }

                    if (r2.ok && d2?.success) {
                        setSelected(new Set((d2.yt_song_ids || []).map(Number)));
                    } else if (!r2.ok) {
                        toast.error(d2?.message || "Failed to load album videos");
                    }
                }
            } catch {
                if (!cancelled) toast.error("Network error");
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, [open, album?.id]);

    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        if (!term) return allVideos;
        return allVideos.filter((v) =>
            `${v.name} ${v.artist}`.toLowerCase().includes(term)
        );
    }, [allVideos, q]);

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
            const res = await fetch(`${API_BASE}/index.php?q=admin.album.setYtVideos`, {
                method: "POST",
                headers: { ...headersAuth, "Content-Type": "application/json" },
                body: JSON.stringify({
                    album_id: Number(album.id),
                    yt_song_ids: Array.from(selected).map(Number),
                }),
            });
            let data = null;
            try { data = await res.json(); } catch { }
            if (res.ok && data?.success) {
                toast.success("Album videos updated");
                onSave?.();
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

    if (!open || !album?.id) return null;

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-3xl rounded-2xl bg-white text-slate-900 border border-slate-200 overflow-hidden shadow-2xl">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                        <svg width="20" height="20" viewBox="0 0 24 24" className="text-red-600 fill-red-600">
                            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.6 3.5 12 3.5 12 3.5s-7.6 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.8.6 9.4.6 9.4.6s7.6 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.8 15.5V8.5L15.8 12l-6 3.5Z" />
                        </svg>
                        Manage Videos (YouTube) — {album?.name}
                    </h3>
                    <Button variant="outline" onClick={onClose} className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50">
                        Close
                    </Button>
                </div>

                <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 border-b border-slate-200">
                    <div className="relative flex-1">
                        <Search className="h-4 w-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                        <Input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search YouTube videos…"
                            className="pl-8 bg-white border-slate-300 text-sm text-slate-900"
                        />
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600">{selected.size} video(s) selected</div>
                </div>

                <div className="px-5 pb-5 max-h-[60vh] overflow-y-auto">
                    {loading ? (
                        <div className="text-slate-600 text-sm">Loading…</div>
                    ) : filtered.length ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {filtered.map((v) => (
                                <label key={v.id} className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={selected.has(Number(v.id))}
                                        onChange={() => toggle(v.id)}
                                        className="accent-sky-500"
                                    />
                                    <div className="w-10 h-10 rounded-md overflow-hidden bg-slate-100 grid place-items-center">
                                        {v.thumb_url ? (
                                            <img src={v.thumb_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="text-slate-400 text-xs">YT</div>
                                        )}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-medium text-slate-900">{v.name}</div>
                                        <div className="truncate text-[11px] text-slate-500">{v.artist || "—"}</div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    ) : (
                        <div className="text-slate-600 text-sm">No videos found.</div>
                    )}
                </div>

                <div className="px-5 py-4 border-t border-slate-200 flex items-center justify-end gap-2 bg-slate-50">
                    <Button variant="outline" onClick={onClose} className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50">Cancel</Button>
                    <Button onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
                </div>
            </div>
        </div>
    );
}

/* ================== Page: AlbumMaster ================== */
export default function AlbumMaster() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [q, setQ] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [manageOpen, setManageOpen] = useState(false);

    // NEW: filters / sorting / pagination
    const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [sortField, setSortField] = useState("created_at"); // created_at | name | songs | status
    const [sortDir, setSortDir] = useState("desc"); // asc | desc
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const load = async () => {
        setLoading(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            url.searchParams.set("q", "admin.albums.list");
            if (q.trim()) url.searchParams.set("qtext", q.trim());
            const res = await fetch(url.toString(), { headers: headersAuth });
            let data = null;
            try {
                data = await res.json();
            } catch (e) { }
            if (res.ok && data?.success) {
                setRows(Array.isArray(data.albums) ? data.albums : []);
            } else {
                toast.error(data?.message || "Failed to load albums");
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

    const totalAlbums = rows.length;
    const totalActive = useMemo(
        () => rows.filter((r) => Number(r.is_active ?? 1) === 1).length,
        [rows]
    );

    // FILTERED rows
    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        const fromDate = dateFrom ? new Date(dateFrom) : null;
        const toDate = dateTo ? new Date(dateTo) : null;

        return rows.filter((r) => {
            // search
            if (term) {
                const hay = `${r.name} ${r.description || ""}`.toLowerCase();
                if (!hay.includes(term)) return false;
            }

            // status filter
            const activeBool = Number(r.is_active ?? 1) === 1;
            if (statusFilter === "active" && !activeBool) return false;
            if (statusFilter === "inactive" && activeBool) return false;

            // date filter
            if (fromDate || toDate) {
                const d = parseRowDate(r);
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

    // SORTED rows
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

            // default: created_at (or id)
            const da = parseRowDate(a);
            const db = parseRowDate(b);
            if (da && db) {
                return (da.getTime() - db.getTime()) * dir;
            }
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

    const onDelete = async (id) => {
        if (!window.confirm("Delete this album permanently?")) return;
        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.album.delete`,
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
            } catch (e) { }
            if (res.ok && data?.success) {
                toast.success("Album deleted");
                setRows((prev) => prev.filter((x) => x.id !== id));
            } else {
                toast.error(data?.message || "Delete failed");
            }
        } catch {
            toast.error("Network error");
        }
    };

    const onToggleActive = async (row) => {
        try {
            const fd = new FormData();
            fd.append("id", row.id);
            fd.append("is_active", row.is_active ? 0 : 1);
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.album.update`,
                {
                    method: "POST",
                    headers: headersAuth,
                    body: fd,
                }
            );
            let data = null;
            try {
                data = await res.json();
            } catch (e) { }
            if (res.ok && data?.success) {
                setRows((prev) =>
                    prev.map((a) =>
                        a.id === row.id
                            ? { ...a, is_active: row.is_active ? 0 : 1 }
                            : a
                    )
                );
            } else {
                toast.error(data?.message || "Update failed");
            }
        } catch {
            toast.error("Network error");
        }
    };

    const handleSubmit = async (payload) => {
        setSaving(true);
        try {
            const fd = new FormData();
            if (payload.id) fd.append("id", payload.id);
            fd.append("name", payload.name);
            if (payload.description)
                fd.append("description", payload.description);
            fd.append("is_active", payload.is_active ?? 1);
            if (payload.image) fd.append("image", payload.image);

            const route = payload.id
                ? "admin.album.update"
                : "admin.album.create";
            const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });
            let data = null;
            try {
                data = await res.json();
            } catch (e) { }
            if (res.ok && data?.success) {
                toast.success(
                    payload.id ? "Album updated" : "Album created"
                );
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
                            <Library className="w-5 h-5 text-sky-600" />
                            <CardTitle className="text-xl font-semibold tracking-tight text-slate-900">
                                Album Master
                            </CardTitle>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600">
                            Manage albums, covers, and attached songs.
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Total:{" "}
                                <span className="font-semibold text-slate-900">
                                    {totalAlbums}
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
                                placeholder="Search albums"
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
                                <Plus className="w-4 h-4 mr-2" /> Add Album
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
                                className="h-8 w-32 bg-white border-slate-300 text-xs text-slate-700"
                            />
                            <span className="text-slate-500">to</span>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => {
                                    setDateTo(e.target.value);
                                    setPage(1);
                                }}
                                className="h-8 w-32 bg-white border-slate-300 text-xs text-slate-700"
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
                <Table>
                    <TableHeader className="bg-slate-50 border-b border-slate-200">
                        <TableRow>
                            <TableHead className="text-slate-500 text-xs w-14">
                                #
                            </TableHead>
                            <TableHead className="text-slate-500 text-xs w-20">
                                Cover
                            </TableHead>
                            <TableHead
                                className="text-slate-500 text-xs cursor-pointer select-none"
                                onClick={() => toggleSort("name")}
                            >
                                <div className="inline-flex items-center gap-1">
                                    Name
                                    <ArrowUpDown className="w-3 h-3" />
                                </div>
                            </TableHead>
                            <TableHead className="text-slate-500 text-xs">
                                Description
                            </TableHead>
                            <TableHead
                                className="text-slate-500 text-xs cursor-pointer select-none w-24"
                                onClick={() => toggleSort("songs")}
                            >
                                <div className="inline-flex items-center gap-1">
                                    Videos
                                    <ArrowUpDown className="w-3 h-3" />
                                </div>
                            </TableHead>
                            <TableHead
                                className="text-slate-500 text-xs cursor-pointer select-none w-32"
                                onClick={() => toggleSort("status")}
                            >
                                <div className="inline-flex items-center gap-1">
                                    Status
                                    <ArrowUpDown className="w-3 h-3" />
                                </div>
                            </TableHead>
                            <TableHead className="text-slate-500 text-xs w-52">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {paginated.length ? (
                            paginated.map((a, i) => (
                                <TableRow
                                    key={a.id}
                                    className="hover:bg-slate-50 border-b border-slate-100"
                                >
                                    <TableCell className="text-xs text-slate-500">
                                        {(page - 1) * pageSize + i + 1}
                                    </TableCell>
                                    <TableCell>
                                        <div className="w-12 h-12 rounded-md overflow-hidden bg-slate-100 border border-slate-200 grid place-items-center">
                                            {a.cover_path ? (
                                                <img
                                                    src={imgUrl(a.cover_path)}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Library className="w-5 h-5 text-slate-400" />
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium max-w-[220px] truncate text-sm text-slate-900">
                                        {a.name}
                                    </TableCell>
                                    <TableCell className="max-w-[360px]">
                                        <div className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                                            {a.description || "—"}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium text-sm text-slate-800">
                                        {Number(a.song_count || 0)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {pill(a.is_active)}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                                onClick={() =>
                                                    onToggleActive(a)
                                                }
                                            >
                                                Toggle
                                            </Button>
                                        </div>
                                    </TableCell>
                                    <TableCell className="space-x-2 whitespace-nowrap">
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                setEditing(a);
                                                setOpenForm(true);
                                            }}
                                        >
                                            <Pencil className="w-4 h-4 mr-1" />{" "}
                                            Edit
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                            onClick={() => onDelete(a.id)}
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />{" "}
                                            Delete
                                        </Button>
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                if (a?.id) {
                                                    setEditing(a);
                                                    setManageOpen(true);
                                                }
                                            }}
                                            disabled={!a?.id}
                                        >
                                            Manage Songs
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="text-center text-slate-500 py-8 text-sm"
                                >
                                    No albums found with current filters.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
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
                        onClick={() =>
                            setPage((p) => Math.max(1, p - 1))
                        }
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Prev
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= pageCount}
                        onClick={() =>
                            setPage((p) => Math.min(pageCount, p + 1))
                        }
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50 disabled:opacity-50"
                    >
                        Next
                    </Button>
                </div>
            </div>

            {/* Modals */}
            <AlbumFormModal
                open={openForm}
                onClose={() => {
                    setOpenForm(false);
                    setEditing(null);
                }}
                initial={editing}
                onSubmit={handleSubmit}
                saving={saving}
            />

            <ManageYTVideosModal
                open={manageOpen && Boolean(editing?.id)}
                onClose={() => setManageOpen(false)}
                album={editing}
                onSave={load}
            />
        </Card>
    );
}
