import React, { useEffect, useMemo, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from "@/components/ui/table";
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
    Music2,
    ArrowUpDown,
    Filter,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL; // e.g. http://localhost/backend
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY; // same as .env: ADMIN_API_KEY

/* ---------------- utils ---------------- */
const headersAuth = { "X-ADMIN-AUTH": ADMIN_KEY };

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

const mmss = (seconds) => {
    if (!seconds && seconds !== 0) return "—";
    const s = Math.max(0, Number(seconds) || 0);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
};

const imgUrl = (path) => {
    if (!path) return "";
    // backend returns like: uploads/songs_img/xyz.jpg
    // serve from API_BASE/<path>
    return `${API_BASE}/public/${path}`.replace(/\/+$/, "").replace(/(?<!:)\/{2,}/g, "/");
};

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

/* ---------------- Modal: Add/Edit Song ---------------- */
function SongFormModal({ open, onClose, initial, onSubmit, saving }) {
    const isEdit = Boolean(initial?.id);
    const [name, setName] = useState(initial?.name || "");
    const [artist, setArtist] = useState(initial?.artist || "");
    const [description, setDescription] = useState(initial?.description || "");
    const [duration, setDuration] = useState(initial?.duration_seconds || "");
    const [isActive, setIsActive] = useState(
        initial?.is_active === 0 ? false : true
    );
    const [image, setImage] = useState(null);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(initial?.image_path ? imgUrl(initial.image_path) : "");

    useEffect(() => {
        if (open) {
            setName(initial?.name || "");
            setArtist(initial?.artist || "");
            setDescription(initial?.description || "");
            setDuration(initial?.duration_seconds || "");
            setIsActive(initial?.is_active === 0 ? false : true);
            setImage(null);
            setFile(null);
            setPreview(initial?.image_path ? imgUrl(initial.image_path) : "");
        }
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
        if (!isEdit && !file) {
            toast.error("Audio file is required");
            return;
        }
        onSubmit({
            id: initial?.id,
            name,
            artist,
            description,
            duration_seconds: duration,
            is_active: isActive ? 1 : 0,
            image,
            file,
        });
    };

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/40 backdrop-blur-sm">
            <form
                onSubmit={submit}
                className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 border border-slate-200 overflow-hidden shadow-2xl"
            >
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                        <Music2 className="w-5 h-5 text-sky-500" />
                        {isEdit ? "Edit Song" : "Add New Song"}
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
                    <div className="md:col-span-2 grid grid-cols-1 gap-4">
                        <div>
                            <Label htmlFor="song-name" className="text-sm text-slate-700">
                                Name *
                            </Label>
                            <Input
                                id="song-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Song title"
                                required
                                className="mt-1 bg-white border-slate-300 text-slate-900"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="song-artist" className="text-sm text-slate-700">
                                    Artist
                                </Label>
                                <Input
                                    id="song-artist"
                                    value={artist}
                                    onChange={(e) => setArtist(e.target.value)}
                                    placeholder="Artist name"
                                    className="mt-1 bg-white border-slate-300 text-slate-900"
                                />
                            </div>
                            <div>
                                <Label htmlFor="song-duration" className="text-sm text-slate-700">
                                    Duration (sec)
                                </Label>
                                <Input
                                    id="song-duration"
                                    type="number"
                                    min={0}
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    placeholder="e.g. 213"
                                    className="mt-1 bg-white border-slate-300 text-slate-900"
                                />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="song-desc" className="text-sm text-slate-700">
                                Description
                            </Label>
                            <textarea
                                id="song-desc"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                placeholder="Short description"
                                className="mt-1 w-full rounded-md bg-white border border-slate-300 px-3 py-2 text-sm outline-none text-slate-900"
                            />
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                            <Checkbox
                                id="song-active"
                                checked={isActive}
                                onCheckedChange={(v) => setIsActive(Boolean(v))}
                            />
                            <Label htmlFor="song-active" className="text-sm text-slate-700">
                                Active
                            </Label>
                        </div>
                    </div>

                    {/* Right column: uploads */}
                    <div className="space-y-4">
                        <div>
                            <Label className="text-sm text-slate-700">
                                Cover Image (jpg/png/webp)
                            </Label>
                            <div className="mt-2 flex items-start gap-3">
                                <div className="w-24 h-24 rounded bg-slate-50 border border-slate-200 overflow-hidden grid place-items-center">
                                    {preview ? (
                                        <img src={preview} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <Music2 className="w-6 h-6 text-slate-400" />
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

                        <div>
                            <Label className="text-sm text-slate-700">
                                Audio File (mp3/wav/ogg/m4a){!isEdit && " *"}
                            </Label>
                            <input
                                type="file"
                                accept=".mp3,.wav,.ogg,.m4a"
                                onChange={(e) => setFile(e.target.files?.[0] || null)}
                                className="mt-2 text-xs sm:text-sm text-slate-700"
                            />
                            {isEdit && (
                                <p className="text-xs text-slate-500 mt-1">
                                    Leave empty to keep existing audio.
                                </p>
                            )}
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
                        {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Song"}
                    </Button>
                </div>
            </form>
        </div>
    );
}

/* ---------------- Page: SongMaster ---------------- */
export default function SongMaster() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [q, setQ] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    // NEW: filters / sorting / pagination
    const [statusFilter, setStatusFilter] = useState("all"); // all | active | inactive
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [sortField, setSortField] = useState("created_at"); // created_at | name | artist | duration | status
    const [sortDir, setSortDir] = useState("desc"); // asc | desc
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const load = async () => {
        setLoading(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            url.searchParams.set("q", "admin.songs.list");
            // backend-level search (optional) — keep as-is
            if (q.trim()) url.searchParams.set("qtext", q.trim());

            const res = await fetch(url.toString(), { headers: headersAuth });
            const data = await res.json();
            if (res.ok && data?.success) {
                setRows(Array.isArray(data.songs) ? data.songs : []);
            } else {
                toast.error(data?.message || "Failed to load songs");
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

    const totalSongs = rows.length;
    const totalActive = useMemo(
        () => rows.filter((r) => Number(r.is_active ?? 1) === 1).length,
        [rows]
    );

    // FILTERED
    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        const fromDate = dateFrom ? new Date(dateFrom) : null;
        const toDate = dateTo ? new Date(dateTo) : null;

        return rows.filter((r) => {
            // search
            if (term) {
                const hay = `${r.id} ${r.name} ${r.artist || ""} ${r.description || ""}`.toLowerCase();
                if (!hay.includes(term)) return false;
            }

            // status filter
            const activeBool = Number(r.is_active ?? 1) === 1;
            if (statusFilter === "active" && !activeBool) return false;
            if (statusFilter === "inactive" && activeBool) return false;

            // date filter
            if (fromDate || toDate) {
                const d = parseRowDate(r);
                if (!d) return true; // if no date, don't drop it silently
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
                return String(a.name || "").localeCompare(String(b.name || "")) * dir;
            }
            if (sortField === "artist") {
                return String(a.artist || "").localeCompare(String(b.artist || "")) * dir;
            }
            if (sortField === "duration") {
                const av = Number(a.duration_seconds || 0);
                const bv = Number(b.duration_seconds || 0);
                return (av - bv) * dir;
            }
            if (sortField === "status") {
                const av = Number(a.is_active ?? 1);
                const bv = Number(b.is_active ?? 1);
                return (av - bv) * dir;
            }

            // default: created_at (or id fallback)
            const da = parseRowDate(a);
            const db = parseRowDate(b);
            if (da && db) {
                return (da.getTime() - db.getTime()) * dir;
            }
            if (da && !db) return -1 * dir;
            if (!da && db) return 1 * dir;
            // fallback by id
            return (Number(a.id || 0) - Number(b.id || 0)) * dir;
        });
        return copy;
    }, [filtered, sortField, sortDir]);

    // PAGINATION
    const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize) || 1);

    useEffect(() => {
        // reset to first page if filters / sorting change and page becomes invalid
        if (page > pageCount) {
            setPage(pageCount);
        }
    }, [page, pageCount]);

    const paginated = useMemo(() => {
        const start = (page - 1) * pageSize;
        return sorted.slice(start, start + pageSize);
    }, [sorted, page, pageSize]);

    const onDelete = async (id) => {
        if (!window.confirm("Delete this song permanently?")) return;
        try {
            const res = await fetch(`${API_BASE}/index.php?q=admin.song.delete`, {
                method: "POST",
                headers: { ...headersAuth, "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                toast.success("Song deleted");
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

            const res = await fetch(`${API_BASE}/index.php?q=admin.song.update`, {
                method: "POST",
                headers: headersAuth, // don't set Content-Type for FormData
                body: fd,
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setRows((prev) =>
                    prev.map((s) => (s.id === row.id ? { ...s, is_active: row.is_active ? 0 : 1 } : s))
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
            if (payload.artist) fd.append("artist", payload.artist);
            if (payload.description) fd.append("description", payload.description);
            if (payload.duration_seconds) fd.append("duration_seconds", payload.duration_seconds);
            fd.append("is_active", payload.is_active ?? 1);
            if (payload.image) fd.append("image", payload.image);
            if (payload.file) fd.append("file", payload.file);

            const route = payload.id ? "admin.song.update" : "admin.song.create";
            const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });
            const data = await res.json();

            if (res.ok && data?.success) {
                toast.success(payload.id ? "Song updated" : "Song created");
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
            setSortDir(field === "name" || field === "artist" ? "asc" : "desc");
        }
    };

    return (
        <Card className="shadow-sm border border-slate-200 bg-white text-slate-900">
            {/* HEADER */}
            <CardHeader className="flex flex-col gap-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Music2 className="w-5 h-5 text-sky-500" />
                            <CardTitle className="text-xl font-semibold tracking-tight text-slate-900">
                                Song Master
                            </CardTitle>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600">
                            Manage all tracks, update metadata, and control availability.
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Total:{" "}
                                <span className="font-semibold text-slate-900">
                                    {totalSongs}
                                </span>
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                                Active:{" "}
                                <span className="font-semibold text-emerald-700">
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
                                placeholder="Search by name, artist, description…"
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
                                    className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
                                />
                                Refresh
                            </Button>

                            <Button
                                onClick={() => {
                                    setEditing(null);
                                    setOpenForm(true);
                                }}
                            >
                                <Plus className="w-4 h-4 mr-2" /> Add Song
                            </Button>
                        </div>
                    </div>
                </div>

                {/* FILTER BAR */}
                <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pt-3 border-t border-slate-200">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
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
                                        : "bg-white text-slate-600 border-slate-200"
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
                                        : "bg-white text-slate-600 border-slate-200"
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
                                        : "bg-white text-slate-600 border-slate-200"
                                    }`}
                            >
                                Inactive
                            </button>
                        </div>

                        {/* Date range filter */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-slate-500 ml-1">Date:</span>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => {
                                    setDateFrom(e.target.value);
                                    setPage(1);
                                }}
                                className="h-8 w-32 bg-white border-slate-300 text-xs"
                            />
                            <span className="text-slate-400">to</span>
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
                            <span className="text-slate-500">Sort by</span>
                            <select
                                value={sortField}
                                onChange={(e) => {
                                    setSortField(e.target.value);
                                    setSortDir(
                                        e.target.value === "name" || e.target.value === "artist"
                                            ? "asc"
                                            : "desc"
                                    );
                                }}
                                className="h-8 rounded-md bg-white border border-slate-300 px-2 text-xs"
                            >
                                <option value="created_at">Newest</option>
                                <option value="name">Name</option>
                                <option value="artist">Artist</option>
                                <option value="duration">Duration</option>
                                <option value="status">Status</option>
                            </select>
                            <button
                                type="button"
                                onClick={() =>
                                    setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))
                                }
                                className="h-8 w-8 inline-flex items-center justify-center rounded-md bg-white border border-slate-300"
                                title="Toggle sort direction"
                            >
                                <ArrowUpDown className="w-3.5 h-3.5 text-slate-600" />
                            </button>
                        </div>

                        <div className="flex items-center gap-1">
                            <span className="text-slate-500">Rows</span>
                            <select
                                value={pageSize}
                                onChange={(e) => {
                                    setPageSize(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-8 rounded-md bg-white border border-slate-300 px-2 text-xs"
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
                            <TableHead className="text-slate-600 text-xs w-14">#</TableHead>
                            <TableHead className="text-slate-600 text-xs w-20">Cover</TableHead>
                            <TableHead
                                className="text-slate-600 text-xs cursor-pointer select-none"
                                onClick={() => toggleSort("name")}
                            >
                                <div className="inline-flex items-center gap-1">
                                    Name
                                    <ArrowUpDown className="w-3 h-3" />
                                </div>
                            </TableHead>
                            <TableHead
                                className="text-slate-600 text-xs cursor-pointer select-none"
                                onClick={() => toggleSort("artist")}
                            >
                                <div className="inline-flex items-center gap-1">
                                    Artist
                                    <ArrowUpDown className="w-3 h-3" />
                                </div>
                            </TableHead>
                            <TableHead
                                className="text-slate-600 text-xs cursor-pointer select-none w-24"
                                onClick={() => toggleSort("duration")}
                            >
                                <div className="inline-flex items-center gap-1">
                                    Duration
                                    <ArrowUpDown className="w-3 h-3" />
                                </div>
                            </TableHead>
                            <TableHead
                                className="text-slate-600 text-xs cursor-pointer select-none w-32"
                                onClick={() => toggleSort("status")}
                            >
                                <div className="inline-flex items-center gap-1">
                                    Status
                                    <ArrowUpDown className="w-3 h-3" />
                                </div>
                            </TableHead>
                            <TableHead className="text-slate-600 text-xs w-40">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {paginated.length ? (
                            paginated.map((s, i) => (
                                <TableRow
                                    key={s.id}
                                    className="hover:bg-slate-50 border-b border-slate-100"
                                >
                                    <TableCell className="text-xs text-slate-500">
                                        {(page - 1) * pageSize + i + 1}
                                    </TableCell>
                                    <TableCell>
                                        <div className="w-12 h-12 rounded-md overflow-hidden bg-slate-100 grid place-items-center">
                                            {s.image_path ? (
                                                <img
                                                    src={imgUrl(s.image_path)}
                                                    alt=""
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <Music2 className="w-5 h-5 text-slate-400" />
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium max-w-[260px]">
                                        <div className="truncate text-sm text-slate-900">
                                            {s.name}
                                        </div>
                                        {s.description && (
                                            <div className="text-[11px] text-slate-500 truncate">
                                                {s.description}
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="max-w-[180px] truncate text-sm text-slate-700">
                                        {s.artist || "—"}
                                    </TableCell>
                                    <TableCell className="text-sm text-slate-700">
                                        {mmss(s.duration_seconds)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {pill(s.is_active)}
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                                onClick={() => onToggleActive(s)}
                                                title="Toggle active"
                                            >
                                                Toggle
                                            </Button>
                                        </div>
                                    </TableCell>
                                    <TableCell className="space-x-2">
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                setEditing(s);
                                                setOpenForm(true);
                                            }}
                                        >
                                            <Pencil className="w-4 h-4 mr-1" /> Edit
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                            onClick={() => onDelete(s.id)}
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" /> Delete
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
                                    No songs found with current filters.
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
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Prev
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= pageCount}
                        onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                        className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    >
                        Next
                    </Button>
                </div>
            </div>

            {/* Modal */}
            <SongFormModal
                open={openForm}
                onClose={() => {
                    setOpenForm(false);
                    setEditing(null);
                }}
                initial={editing}
                onSubmit={handleSubmit}
                saving={saving}
            />
        </Card>
    );
}
