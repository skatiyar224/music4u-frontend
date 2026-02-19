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
    ArrowUpDown,
    Filter,
    Youtube,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;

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

const ytThumbUrl = (videoId) =>
    videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "";

const extractYoutubeId = (val) => {
    if (!val) return null;
    const url = String(val).trim();

    // Sirf ID diya ho
    if (/^[a-zA-Z0-9_-]{6,}$/.test(url)) {
        return url;
    }

    // Short link: https://youtu.be/VIDEOID
    let m = url.match(/youtu\.be\/([^?&/]+)/i);
    if (m) return m[1];

    // Normal link: ...?v=VIDEOID
    m = url.match(/[?&]v=([^?&]+)/i);
    if (m) return m[1];

    // Embed link: /embed/VIDEOID
    m = url.match(/\/embed\/([^?&/]+)/i);
    if (m) return m[1];

    return null;
};

/* ------------ Modal: Add/Edit YouTube Song ------------ */

function YoutubeSongFormModal({
    open,
    onClose,
    initial,
    onSubmit,
    saving,
    categories,
    subCategories,
}) {
    const isEdit = Boolean(initial?.id);
    const [name, setName] = useState(initial?.name || "");
    const [artist, setArtist] = useState(initial?.artist || "");
    const [description, setDescription] = useState(initial?.description || "");
    const [duration, setDuration] = useState(initial?.duration_seconds || "");
    const [isActive, setIsActive] = useState(
        initial?.is_active === 0 ? false : true
    );
    const [youtubeUrl, setYoutubeUrl] = useState("");
    const [ytStatus, setYtStatus] = useState(null);
    const [checking, setChecking] = useState(false);

    const [categoryId, setCategoryId] = useState(
        initial?.category_id ? String(initial.category_id) : ""
    );
    const [subCategoryId, setSubCategoryId] = useState(
        initial?.sub_category_id ? String(initial.sub_category_id) : ""
    );
    const [year, setYear] = useState(initial?.year || "");
    const [type, setType] = useState(initial?.type || "");
    const [origin, setOrigin] = useState(initial?.origin || "");
    const [keywords, setKeywords] = useState(initial?.keywords || "");
    const [language, setLanguage] = useState(initial?.language || "");
    const [country, setCountry] = useState(initial?.country || "");

    useEffect(() => {
        // ❌ Edit mode me duplicate check nahi chalega
        if (!youtubeUrl || initial?.id) return;

        const t = setTimeout(async () => {
            setChecking(true);
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.yt_song.check&youtube=${encodeURIComponent(youtubeUrl)}`,
                { headers: headersAuth }
            );
            const data = await res.json();
            setYtStatus(data);
            setChecking(false);
        }, 600);

        return () => clearTimeout(t);
    }, [youtubeUrl, initial?.id]);

    useEffect(() => {
        if (open) {
            setName(initial?.name || "");
            setArtist(initial?.artist || "");
            setDescription(initial?.description || "");
            setDuration(initial?.duration_seconds || "");
            setIsActive(initial?.is_active === 0 ? false : true);
            setYtStatus(null);
            setChecking(false);

            setCategoryId(initial?.category_id ? String(initial.category_id) : "");
            setSubCategoryId(initial?.sub_category_id ? String(initial.sub_category_id) : "");
            setYear(initial?.year || "");
            setType(initial?.type || "");
            setOrigin(initial?.origin || "");

            if (initial?.youtube_video_id) {
                setYoutubeUrl(`https://youtu.be/${initial.youtube_video_id}`);
            } else {
                setYoutubeUrl("");
            }
        }
    }, [open, initial]);

    if (!open) return null;

    const submit = (e) => {
        e.preventDefault();
        if (!youtubeUrl.trim()) {
            toast.error("YouTube link is required");
            return;
        }
        if (!name.trim()) {
            toast.error("Name is required");
            return;
        }

        onSubmit({
            id: initial?.id,
            name,
            artist,
            description,
            duration_seconds: duration,
            is_active: isActive ? 1 : 0,
            youtube_url: youtubeUrl,
            category_id: categoryId || null,
            sub_category_id: subCategoryId || null,
            year: year || "",
            type,
            origin,
            keywords,
            language,
            country,
        });
    };

    const filteredSubCategories = subCategories.filter((sc) =>
        categoryId ? Number(sc.category_id) === Number(categoryId) : true
    );

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/40 backdrop-blur-sm">
            <form
                onSubmit={submit}
                className="w-full h-[95%] max-w-2xl rounded-2xl overflow-y-auto bg-white text-slate-900 border border-slate-200 overflow-hidden shadow-2xl"
            >
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                    <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900">
                        <Youtube className="w-5 h-5 text-red-500" />
                        {isEdit ? "Edit YouTube Track" : "Add YouTube Track"}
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
                            <Label htmlFor="yt-name" className="text-sm text-slate-700">
                                Name *
                            </Label>
                            <Input
                                id="yt-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Song title"
                                required
                                className="mt-1 bg-white border-slate-300 text-slate-900"
                            />
                        </div>

                        <div>
                            <Label htmlFor="yt-url" className="text-sm text-slate-700">
                                YouTube Link / ID *
                            </Label>
                            <Input
                                id="yt-url"
                                value={youtubeUrl}
                                onChange={(e) => setYoutubeUrl(e.target.value)}
                                placeholder="Paste full YouTube URL or just video ID"
                                required
                                className="mt-1 bg-white border-slate-300 text-slate-900"
                            />
                            <p className="text-[11px] text-slate-500 mt-1">
                                Example: https://youtu.be/VIDEOID or
                                https://www.youtube.com/watch?v=VIDEOID
                            </p>
                            {checking && <p className="text-xs text-slate-500">Checking...</p>}
                            {ytStatus && (
                                <p className={`text-xs ${ytStatus.exists ? "text-red-600" : "text-emerald-600"}`}>
                                    {ytStatus.message}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="yt-artist" className="text-sm text-slate-700">
                                    Artist
                                </Label>
                                <Input
                                    id="yt-artist"
                                    value={artist}
                                    onChange={(e) => setArtist(e.target.value)}
                                    placeholder="Artist name"
                                    className="mt-1 bg-white border-slate-300 text-slate-900"
                                />
                            </div>
                            <div>
                                <Label htmlFor="yt-duration" className="text-sm text-slate-700">
                                    Duration (sec)
                                </Label>
                                <Input
                                    id="yt-duration"
                                    type="number"
                                    min={0}
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    placeholder="e.g. 213"
                                    className="mt-1 bg-white border-slate-300 text-slate-900"
                                />
                            </div>
                        </div>

                        {/* Category + Sub Category */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="yt-category" className="text-sm text-slate-700">
                                    Category
                                </Label>
                                <select
                                    id="yt-category"
                                    value={categoryId}
                                    onChange={(e) => {
                                        setCategoryId(e.target.value);
                                        setSubCategoryId("");
                                    }}
                                    className="mt-1 w-full rounded-md bg-white border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none"
                                >
                                    <option value="">Select category</option>
                                    {categories.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <Label htmlFor="yt-sub-category" className="text-sm text-slate-700">
                                    Sub Category
                                </Label>
                                <select
                                    id="yt-sub-category"
                                    value={subCategoryId}
                                    onChange={(e) => setSubCategoryId(e.target.value)}
                                    disabled={!categoryId && !filteredSubCategories.length}
                                    className="mt-1 w-full rounded-md bg-white border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none disabled:bg-slate-50"
                                >
                                    <option value="">Select sub category</option>
                                    {filteredSubCategories.map((sc) => (
                                        <option key={sc.id} value={sc.id}>
                                            {sc.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Year / Type / Origin */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <Label htmlFor="yt-year" className="text-sm text-slate-700">
                                    Year
                                </Label>
                                <Input
                                    id="yt-year"
                                    type="number"
                                    min={1900}
                                    max={2100}
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    placeholder="e.g. 2024"
                                    className="mt-1 bg-white border-slate-300 text-slate-900"
                                />
                            </div>
                            <div>
                                <Label htmlFor="yt-type" className="text-sm text-slate-700">
                                    Type
                                </Label>
                                <Input
                                    id="yt-type"
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    placeholder="Audio / Video / Remix..."
                                    className="mt-1 bg-white border-slate-300 text-slate-900"
                                />
                            </div>
                            <div>
                                <Label htmlFor="yt-origin" className="text-sm text-slate-700">
                                    Origin
                                </Label>
                                <Input
                                    id="yt-origin"
                                    value={origin}
                                    onChange={(e) => setOrigin(e.target.value)}
                                    placeholder="India / US / Regional..."
                                    className="mt-1 bg-white border-slate-300 text-slate-900"
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Keywords</Label>
                            <Input
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                placeholder="romantic, sad, bollywood"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Language</Label>
                                <Input value={language} onChange={(e) => setLanguage(e.target.value)} />
                            </div>
                            <div>
                                <Label>Country</Label>
                                <Input value={country} onChange={(e) => setCountry(e.target.value)} />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="yt-desc" className="text-sm text-slate-700">
                                Description
                            </Label>
                            <textarea
                                id="yt-desc"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                placeholder="Short description"
                                className="mt-1 w-full rounded-md bg-white border border-slate-300 px-3 py-2 text-sm outline-none text-slate-900"
                            />
                        </div>

                        <div className="flex items-center gap-2 mt-1">
                            <Checkbox
                                id="yt-active"
                                checked={isActive}
                                onCheckedChange={(v) => setIsActive(Boolean(v))}
                            />
                            <Label htmlFor="yt-active" className="text-sm text-slate-700">
                                Active
                            </Label>
                        </div>
                    </div>

                    {/* Right column: thumbnail preview */}
                    <div className="space-y-4">
                        <div>
                            <Label className="text-sm text-slate-700">Preview</Label>
                            <div className="mt-2 w-32 h-20 rounded bg-slate-50 border border-slate-200 overflow-hidden grid place-items-center">
                                {youtubeUrl ? (
                                    <img
                                        src={ytThumbUrl(
                                            youtubeUrl.replace(/.*v=([^&]+).*/, "$1")
                                        )}
                                        alt=""
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                ) : (
                                    <Youtube className="w-6 h-6 text-red-500" />
                                )}
                            </div>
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
                    <Button type="submit" disabled={saving || (!initial?.id && ytStatus?.exists)}>
                        {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Track"}
                    </Button>
                </div>
            </form>
        </div>
    );
}

/* ------------ Page: YoutubeSongMaster ------------ */

export default function YoutubeSongMaster() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [q, setQ] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const [statusFilter, setStatusFilter] = useState("all");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [sortField, setSortField] = useState("created_at");
    const [sortDir, setSortDir] = useState("desc");
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // new: meta lists
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);

    const load = async () => {
        setLoading(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            url.searchParams.set("q", "admin.yt_songs.list");
            if (q.trim()) url.searchParams.set("qtext", q.trim());

            const res = await fetch(url.toString(), { headers: headersAuth });
            const data = await res.json();
            if (res.ok && data?.success) {
                setRows(Array.isArray(data.songs) ? data.songs : []);
            } else {
                toast.error(data?.message || "Failed to load YouTube tracks");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setLoading(false);
        }
    };

    const loadMeta = async () => {
        try {
            const [catsRes, subRes] = await Promise.all([
                fetch(`${API_BASE}/index.php?q=admin.music_categories.list`, {
                    headers: headersAuth,
                }),
                fetch(`${API_BASE}/index.php?q=admin.music_sub_categories.list`, {
                    headers: headersAuth,
                }),
            ]);

            const catsData = await catsRes.json();
            const subData = await subRes.json();

            if (catsRes.ok && catsData?.success) {
                setCategories(
                    Array.isArray(catsData.categories) ? catsData.categories : []
                );
            } else {
                toast.error(catsData?.message || "Failed to load categories");
            }

            if (subRes.ok && subData?.success) {
                setSubCategories(
                    Array.isArray(subData.sub_categories)
                        ? subData.sub_categories
                        : []
                );
            } else {
                toast.error(subData?.message || "Failed to load sub categories");
            }
        } catch {
            toast.error("Network error while loading categories");
        }
    };

    useEffect(() => {
        load();
        loadMeta();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const totalSongs = rows.length;
    const totalActive = useMemo(
        () => rows.filter((r) => Number(r.is_active ?? 1) === 1).length,
        [rows]
    );

    const filtered = useMemo(() => {
        const term = q.trim().toLowerCase();
        const fromDate = dateFrom ? new Date(dateFrom) : null;
        const toDate = dateTo ? new Date(dateTo) : null;

        return rows.filter((r) => {
            if (term) {
                const hay = `${r.id} ${r.name} ${r.artist || ""} ${r.description || ""} ${r.youtube_video_id || ""
                    } ${r.category_name || ""} ${r.sub_category_name || ""} ${r.year || ""} ${r.type || ""
                    } ${r.origin || ""}`.toLowerCase();
                if (!hay.includes(term)) return false;
            }

            const activeBool = Number(r.is_active ?? 1) === 1;
            if (statusFilter === "active" && !activeBool) return false;
            if (statusFilter === "inactive" && activeBool) return false;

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
            if (sortField === "year") {
                const av = Number(a.year || 0);
                const bv = Number(b.year || 0);
                return (av - bv) * dir;
            }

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
        if (!window.confirm("Delete this YouTube track permanently?")) return;
        try {
            const res = await fetch(`${API_BASE}/index.php?q=admin.yt_song.delete`, {
                method: "POST",
                headers: { ...headersAuth, "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                toast.success("Track deleted");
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

            const res = await fetch(`${API_BASE}/index.php?q=admin.yt_song.update`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setRows((prev) =>
                    prev.map((s) =>
                        s.id === row.id ? { ...s, is_active: row.is_active ? 0 : 1 } : s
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
        // 🔍 1) YouTube ID nikaalo (frontend level validation)
        const videoId = extractYoutubeId(payload.youtube_url || payload.youtube_video_id || "");
        if (!videoId) {
            toast.error("Invalid YouTube URL or video id");
            return;
        }

        // 🔐 2) Duplicate check (rows state ke andar already loaded tracks)
        const alreadyExists = rows.some(
            (r) =>
                r.youtube_video_id === videoId &&
                (!payload.id || Number(r.id) !== Number(payload.id)) // edit mein khud ko ignore karega
        );

        if (alreadyExists) {
            toast.error("Yeh YouTube video already list mein added hai.");
            return;
        }

        setSaving(true);
        try {
            const fd = new FormData();
            if (payload.id) fd.append("id", payload.id);
            fd.append("name", payload.name);
            if (payload.artist) fd.append("artist", payload.artist);
            if (payload.description) fd.append("description", payload.description);
            if (payload.duration_seconds)
                fd.append("duration_seconds", payload.duration_seconds);
            fd.append("is_active", payload.is_active ?? 1);
            if (payload.youtube_url) fd.append("youtube_url", payload.youtube_url);

            // new meta fields
            if (payload.category_id) fd.append("category_id", payload.category_id);
            if (payload.sub_category_id)
                fd.append("sub_category_id", payload.sub_category_id);
            if (payload.year) fd.append("year", payload.year);
            if (payload.type) fd.append("type", payload.type);
            if (payload.origin) fd.append("origin", payload.origin);

            // SEO fields (🔥 THIS WAS MISSING)
            if (payload.keywords) fd.append("keywords", payload.keywords);
            if (payload.language) fd.append("language", payload.language);
            if (payload.country) fd.append("country", payload.country);

            const route = payload.id ? "admin.yt_song.update" : "admin.yt_song.create";
            const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });
            const data = await res.json();

            if (res.ok && data?.success) {
                toast.success(payload.id ? "Track updated" : "Track created");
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
            setSortDir(
                field === "name" || field === "artist" ? "asc" : "desc"
            );
        }
    };

    return (
        <Card className="shadow-sm border border-slate-200 bg-white text-slate-900 overflow-x-auto">
            <CardHeader className="flex flex-col gap-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Youtube className="w-5 h-5 text-red-500" />
                            <CardTitle className="text-xl font-semibold tracking-tight text-slate-900">
                                YouTube Tracks
                            </CardTitle>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600">
                            Manage YouTube-based songs using video links.
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Total{" "}
                                <span className="font-semibold text-slate-900">
                                    {totalSongs}
                                </span>
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                                Active{" "}
                                <span className="font-semibold text-emerald-700">
                                    {totalActive}
                                </span>
                            </span>
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Showing{" "}
                                <span className="font-semibold text-slate-900">
                                    {paginated.length}/{sorted.length}
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="flex flex-col items-stretch sm:flex-row sm:items-center gap-2 sm:gap-3">
                        <div className="relative w-full sm:w-64">
                            <Search className="h-4 w-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                            <Input
                                value={q}
                                onChange={(e) => {
                                    setQ(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search by name, artist, category, type…"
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
                                <Plus className="w-4 h-4 mr-2" /> Add YouTube Track
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="mt-2 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between pt-3 border-t border-slate-200">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                            <Filter className="w-3 h-3" />
                            Filters:
                        </span>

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

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                        <div className="flex items-center gap-1">
                            <span className="text-slate-500">Sort by</span>
                            <select
                                value={sortField}
                                onChange={(e) => {
                                    setSortField(e.target.value);
                                    setSortDir(
                                        e.target.value === "name" ||
                                            e.target.value === "artist"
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
                                <option value="year">Year</option>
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

            <CardContent className="p-0">
                <div className="relative w-full overflow-x-auto">
                    <Table className="min-w-[1800px]">
                        <TableHeader className="bg-slate-50 border-b border-slate-200">
                            <TableRow>
                                <TableHead className="text-slate-600 text-xs w-14">#</TableHead>
                                <TableHead className="text-slate-600 text-xs w-20">Thumb</TableHead>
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
                                <TableHead className="text-slate-600 text-xs w-32">
                                    Category
                                </TableHead>
                                <TableHead className="text-slate-600 text-xs w-40">
                                    Sub Category
                                </TableHead>
                                <TableHead
                                    className="text-slate-600 text-xs cursor-pointer select-none w-20"
                                    onClick={() => toggleSort("year")}
                                >
                                    <div className="inline-flex items-center gap-1">
                                        Year
                                        <ArrowUpDown className="w-3 h-3" />
                                    </div>
                                </TableHead>
                                <TableHead className="text-slate-600 text-xs w-32">
                                    Type
                                </TableHead>
                                <TableHead className="text-slate-600 text-xs w-32">
                                    Origin
                                </TableHead>
                                <TableHead className="text-slate-600 text-xs w-40">
                                    YouTube ID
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
                                <TableHead className="text-slate-600 text-xs cursor-pointer select-none w-32">Availability</TableHead>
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
                                                {s.youtube_video_id ? (
                                                    <img
                                                        src={ytThumbUrl(s.youtube_video_id)}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <Youtube className="w-5 h-5 text-red-500" />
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
                                        <TableCell className="max-w-[150px] truncate text-xs text-slate-700">
                                            {s.category_name || "—"}
                                        </TableCell>
                                        <TableCell className="max-w-[180px] truncate text-xs text-slate-700">
                                            {s.sub_category_name || "—"}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-700">
                                            {s.year || "—"}
                                        </TableCell>
                                        <TableCell className="max-w-[120px] truncate text-xs text-slate-700">
                                            {s.type || "—"}
                                        </TableCell>
                                        <TableCell className="max-w-[120px] truncate text-xs text-slate-700">
                                            {s.origin || "—"}
                                        </TableCell>
                                        <TableCell className="text-xs text-slate-700">
                                            {s.youtube_video_id || "—"}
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
                                        <TableCell>
                                            {Number(s.is_available) === 1 ? (
                                                <span className="inline-flex rounded-full px-2 py-0.5 text-xs bg-emerald-50 text-emerald-700">
                                                    Available
                                                </span>
                                            ) : (
                                                <span
                                                    title={s.unavailable_reason || "Unavailable"}
                                                    className="inline-flex rounded-full px-2 py-0.5 text-xs bg-rose-50 text-rose-700"
                                                >
                                                    Unavailable
                                                </span>
                                            )}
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
                                        colSpan={13}
                                        className="text-center text-slate-500 py-8 text-sm"
                                    >
                                        No YouTube tracks found with current filters.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>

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

            <YoutubeSongFormModal
                open={openForm}
                onClose={() => {
                    setOpenForm(false);
                    setEditing(null);
                }}
                initial={editing}
                onSubmit={handleSubmit}
                saving={saving}
                categories={categories}
                subCategories={subCategories}
            />
        </Card >
    );
}
