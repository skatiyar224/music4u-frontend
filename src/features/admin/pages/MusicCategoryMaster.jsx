// src/features/admin/pages/MusicCategoryMaster.jsx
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
import { Tag, ListTree, Plus, Pencil, Trash2, RefreshCw } from "lucide-react";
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

export default function MusicCategoryMaster() {
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [loading, setLoading] = useState(false);

    // --- Category form state ---
    const [catName, setCatName] = useState("");
    const [catActive, setCatActive] = useState(true);
    const [editingCategory, setEditingCategory] = useState(null);
    const [savingCategory, setSavingCategory] = useState(false);

    // --- Sub Category form state ---
    const [subName, setSubName] = useState("");
    const [subCatId, setSubCatId] = useState("");
    const [subActive, setSubActive] = useState(true);
    const [editingSub, setEditingSub] = useState(null);
    const [savingSub, setSavingSub] = useState(false);

    const loadCategories = async () => {
        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.music_categories.list`,
                { headers: headersAuth }
            );
            const data = await res.json();
            if (res.ok && data?.success) {
                setCategories(Array.isArray(data.categories) ? data.categories : []);
            } else {
                toast.error(data?.message || "Failed to load categories");
            }
        } catch {
            toast.error("Network error while loading categories");
        }
    };

    const loadSubCategories = async () => {
        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.music_subcategories.list`,
                { headers: headersAuth }
            );
            const data = await res.json();
            if (res.ok && data?.success) {
                setSubCategories(
                    Array.isArray(data.sub_categories) ? data.sub_categories : []
                );
            } else {
                toast.error(data?.message || "Failed to load sub categories");
            }
        } catch {
            toast.error("Network error while loading sub categories");
        }
    };

    const loadAll = async () => {
        setLoading(true);
        await Promise.all([loadCategories(), loadSubCategories()]);
        setLoading(false);
    };

    useEffect(() => {
        loadAll();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const totalCategories = categories.length;
    const activeCategories = useMemo(
        () => categories.filter((c) => Number(c.is_active ?? 1) === 1).length,
        [categories]
    );
    const totalSubCategories = subCategories.length;

    const categoryMap = useMemo(
        () =>
            Object.fromEntries(
                categories.map((c) => [String(c.id), c.name ?? `#${c.id}`])
            ),
        [categories]
    );

    const subCountByCategory = useMemo(() => {
        const acc = {};
        for (const sc of subCategories) {
            const cid = String(sc.category_id ?? "");
            if (!cid) continue;
            acc[cid] = (acc[cid] || 0) + 1;
        }
        return acc;
    }, [subCategories]);

    // -------- Category handlers --------

    const resetCategoryForm = () => {
        setCatName("");
        setCatActive(true);
        setEditingCategory(null);
    };

    const handleSubmitCategory = async (e) => {
        e.preventDefault();
        if (!catName.trim()) {
            toast.error("Category name is required");
            return;
        }

        setSavingCategory(true);
        try {
            const fd = new FormData();
            fd.append("name", catName.trim());
            fd.append("is_active", catActive ? 1 : 0);
            let route = "admin.music_category.create";

            if (editingCategory) {
                fd.append("id", editingCategory.id);
                route = "admin.music_category.update";
            }

            const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });
            const data = await res.json();

            if (res.ok && data?.success) {
                toast.success(
                    editingCategory ? "Category updated" : "Category created"
                );
                resetCategoryForm();
                await loadCategories();
            } else {
                toast.error(data?.message || "Save failed");
            }
        } catch {
            toast.error("Network error while saving category");
        } finally {
            setSavingCategory(false);
        }
    };

    const handleEditCategory = (row) => {
        setEditingCategory(row);
        setCatName(row.name || "");
        setCatActive(Number(row.is_active ?? 1) === 1);
    };

    const handleDeleteCategory = async (row) => {
        if (
            !window.confirm(
                "Delete this category? (Sub-categories may also be affected)"
            )
        )
            return;

        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.music_category.delete`,
                {
                    method: "POST",
                    headers: { ...headersAuth, "Content-Type": "application/json" },
                    body: JSON.stringify({ id: row.id }),
                }
            );
            const data = await res.json();
            if (res.ok && data?.success) {
                toast.success("Category deleted");
                await loadAll();
            } else {
                toast.error(data?.message || "Delete failed");
            }
        } catch {
            toast.error("Network error while deleting category");
        }
    };

    const toggleCategoryActive = async (row) => {
        try {
            const fd = new FormData();
            fd.append("id", row.id);
            fd.append("is_active", row.is_active ? 0 : 1);

            const res = await fetch(
                `${API_BASE}/index.php?q=admin.music_category.update`,
                {
                    method: "POST",
                    headers: headersAuth,
                    body: fd,
                }
            );
            const data = await res.json();
            if (res.ok && data?.success) {
                setCategories((prev) =>
                    prev.map((c) =>
                        c.id === row.id ? { ...c, is_active: row.is_active ? 0 : 1 } : c
                    )
                );
            } else {
                toast.error(data?.message || "Update failed");
            }
        } catch {
            toast.error("Network error while updating category");
        }
    };

    // -------- Sub Category handlers --------

    const resetSubForm = () => {
        setSubName("");
        setSubCatId("");
        setSubActive(true);
        setEditingSub(null);
    };

    const handleSubmitSubCategory = async (e) => {
        e.preventDefault();
        if (!subCatId) {
            toast.error("Please select a category");
            return;
        }
        if (!subName.trim()) {
            toast.error("Sub category name is required");
            return;
        }

        setSavingSub(true);
        try {
            const fd = new FormData();
            fd.append("category_id", subCatId);
            fd.append("name", subName.trim());
            fd.append("is_active", subActive ? 1 : 0);

            let route = "admin.music_sub_category.create";
            if (editingSub) {
                fd.append("id", editingSub.id);
                route = "admin.music_sub_category.update";
            }

            const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });
            const data = await res.json();

            if (res.ok && data?.success) {
                toast.success(
                    editingSub ? "Sub category updated" : "Sub category created"
                );
                resetSubForm();
                await loadSubCategories();
            } else {
                toast.error(data?.message || "Save failed");
            }
        } catch {
            toast.error("Network error while saving sub category");
        } finally {
            setSavingSub(false);
        }
    };

    const handleEditSub = (row) => {
        setEditingSub(row);
        setSubName(row.name || "");
        setSubCatId(row.category_id ? String(row.category_id) : "");
        setSubActive(Number(row.is_active ?? 1) === 1);
    };

    const handleDeleteSub = async (row) => {
        if (!window.confirm("Delete this sub category?")) return;

        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.music_sub_category.delete`,
                {
                    method: "POST",
                    headers: { ...headersAuth, "Content-Type": "application/json" },
                    body: JSON.stringify({ id: row.id }),
                }
            );
            const data = await res.json();
            if (res.ok && data?.success) {
                toast.success("Sub category deleted");
                await loadSubCategories();
            } else {
                toast.error(data?.message || "Delete failed");
            }
        } catch {
            toast.error("Network error while deleting sub category");
        }
    };

    const toggleSubActive = async (row) => {
        try {
            const fd = new FormData();
            fd.append("id", row.id);
            fd.append("is_active", row.is_active ? 0 : 1);

            const res = await fetch(
                `${API_BASE}/index.php?q=admin.music_sub_category.update`,
                {
                    method: "POST",
                    headers: headersAuth,
                    body: fd,
                }
            );
            const data = await res.json();
            if (res.ok && data?.success) {
                setSubCategories((prev) =>
                    prev.map((sc) =>
                        sc.id === row.id ? { ...sc, is_active: row.is_active ? 0 : 1 } : sc
                    )
                );
            } else {
                toast.error(data?.message || "Update failed");
            }
        } catch {
            toast.error("Network error while updating sub category");
        }
    };

    return (
        <Card className="shadow-sm border border-slate-200 bg-white text-slate-900">
            <CardHeader className="flex flex-col gap-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Tag className="w-5 h-5 text-emerald-600" />
                            <CardTitle className="text-xl font-semibold tracking-tight text-slate-900">
                                Music Categories & Sub Categories
                            </CardTitle>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600">
                            Manage category & sub-category master data for songs / YouTube
                            tracks.
                        </p>
                        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Categories:{" "}
                                <span className="font-semibold text-slate-900">
                                    {totalCategories}
                                </span>{" "}
                                • Active:{" "}
                                <span className="font-semibold text-emerald-700">
                                    {activeCategories}
                                </span>
                            </span>
                            <span className="rounded-full bg-slate-50 px-2 py-0.5 border border-slate-200">
                                Sub Categories:{" "}
                                <span className="font-semibold text-slate-900">
                                    {totalSubCategories}
                                </span>
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={loadAll}
                            disabled={loading}
                            className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                        >
                            <RefreshCw
                                className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
                            />
                            Refresh
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="p-4 md:p-6">
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* -------- CATEGORY COLUMN -------- */}
                    <div className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <Tag className="w-4 h-4 text-emerald-600" />
                                <h3 className="font-semibold text-sm text-slate-900">
                                    Category
                                </h3>
                            </div>
                            <form
                                onSubmit={handleSubmitCategory}
                                className="space-y-3 text-sm"
                            >
                                <div className="space-y-1">
                                    <Label htmlFor="cat-name" className="text-xs text-slate-700">
                                        Name *
                                    </Label>
                                    <Input
                                        id="cat-name"
                                        value={catName}
                                        onChange={(e) => setCatName(e.target.value)}
                                        placeholder="e.g. Bollywood, Lofi, Workout..."
                                        className="bg-white border-slate-300 text-slate-900"
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="cat-active"
                                        checked={catActive}
                                        onCheckedChange={(v) => setCatActive(Boolean(v))}
                                    />
                                    <Label
                                        htmlFor="cat-active"
                                        className="text-xs text-slate-700"
                                    >
                                        Active
                                    </Label>
                                </div>
                                <div className="flex gap-2 pt-1">
                                    <Button size="sm" type="submit" disabled={savingCategory}>
                                        <Plus className="w-4 h-4 mr-1" />
                                        {editingCategory ? "Save Category" : "Add Category"}
                                    </Button>
                                    {editingCategory && (
                                        <Button
                                            size="sm"
                                            type="button"
                                            variant="outline"
                                            className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                            onClick={resetCategoryForm}
                                        >
                                            Cancel edit
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </div>

                        <div className="rounded-xl border border-slate-200 overflow-hidden">
                            <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-700 flex items-center gap-1">
                                    <Tag className="w-3 h-3" />
                                    Category List
                                </span>
                            </div>
                            <div className="max-h-[380px] overflow-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50/80">
                                            <TableHead className="text-xs w-10">#</TableHead>
                                            <TableHead className="text-xs">Name</TableHead>
                                            <TableHead className="text-xs w-20">Status</TableHead>
                                            <TableHead className="text-xs w-24 text-right">
                                                Subs
                                            </TableHead>
                                            <TableHead className="text-xs w-32 text-right">
                                                Actions
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {categories.length ? (
                                            categories.map((c, i) => (
                                                <TableRow
                                                    key={c.id}
                                                    className="hover:bg-slate-50 border-b border-slate-100"
                                                >
                                                    <TableCell className="text-[11px] text-slate-500">
                                                        {i + 1}
                                                    </TableCell>
                                                    <TableCell className="text-sm text-slate-900">
                                                        {c.name}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            {pill(c.is_active)}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right text-xs text-slate-600">
                                                        {subCountByCategory[String(c.id)] || 0}
                                                    </TableCell>
                                                    <TableCell className="text-right space-x-1">
                                                        <Button
                                                            size="icon"
                                                            variant="outline"
                                                            className="h-7 w-7 bg-white border-slate-300"
                                                            title="Edit"
                                                            onClick={() => handleEditCategory(c)}
                                                        >
                                                            <Pencil className="w-3 h-3" />
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="outline"
                                                            className="h-7 w-7 bg-white border-slate-300"
                                                            title="Toggle active"
                                                            onClick={() => toggleCategoryActive(c)}
                                                        >
                                                            <ListTree className="w-3 h-3 rotate-90" />
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="outline"
                                                            className="h-7 w-7 bg-white border-rose-200 text-rose-700"
                                                            title="Delete"
                                                            onClick={() => handleDeleteCategory(c)}
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={5}
                                                    className="text-center text-xs text-slate-500 py-4"
                                                >
                                                    No categories found.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>

                    {/* -------- SUB CATEGORY COLUMN -------- */}
                    <div className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                            <div className="flex items-center gap-2 mb-3">
                                <ListTree className="w-4 h-4 text-sky-600" />
                                <h3 className="font-semibold text-sm text-slate-900">
                                    Sub Category
                                </h3>
                            </div>
                            <form
                                onSubmit={handleSubmitSubCategory}
                                className="space-y-3 text-sm"
                            >
                                <div className="space-y-1">
                                    <Label
                                        htmlFor="sub-category-cat"
                                        className="text-xs text-slate-700"
                                    >
                                        Category *
                                    </Label>
                                    <select
                                        id="sub-category-cat"
                                        value={subCatId}
                                        onChange={(e) => setSubCatId(e.target.value)}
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
                                <div className="space-y-1">
                                    <Label
                                        htmlFor="sub-name"
                                        className="text-xs text-slate-700"
                                    >
                                        Sub Category Name *
                                    </Label>
                                    <Input
                                        id="sub-name"
                                        value={subName}
                                        onChange={(e) => setSubName(e.target.value)}
                                        placeholder="e.g. Romantic, Party, Sad..."
                                        className="bg-white border-slate-300 text-slate-900"
                                    />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="sub-active"
                                        checked={subActive}
                                        onCheckedChange={(v) => setSubActive(Boolean(v))}
                                    />
                                    <Label
                                        htmlFor="sub-active"
                                        className="text-xs text-slate-700"
                                    >
                                        Active
                                    </Label>
                                </div>
                                <div className="flex gap-2 pt-1">
                                    <Button size="sm" type="submit" disabled={savingSub}>
                                        <Plus className="w-4 h-4 mr-1" />
                                        {editingSub ? "Save Sub Category" : "Add Sub Category"}
                                    </Button>
                                    {editingSub && (
                                        <Button
                                            size="sm"
                                            type="button"
                                            variant="outline"
                                            className="bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                                            onClick={resetSubForm}
                                        >
                                            Cancel edit
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </div>

                        <div className="rounded-xl border border-slate-200 overflow-hidden">
                            <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center justify-between">
                                <span className="text-xs font-medium text-slate-700 flex items-center gap-1">
                                    <ListTree className="w-3 h-3" />
                                    Sub Category List
                                </span>
                            </div>
                            <div className="max-h-[380px] overflow-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-slate-50/80">
                                            <TableHead className="text-xs w-10">#</TableHead>
                                            <TableHead className="text-xs">Name</TableHead>
                                            <TableHead className="text-xs w-32">
                                                Category
                                            </TableHead>
                                            <TableHead className="text-xs w-20">Status</TableHead>
                                            <TableHead className="text-xs w-32 text-right">
                                                Actions
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {subCategories.length ? (
                                            subCategories.map((sc, i) => (
                                                <TableRow
                                                    key={sc.id}
                                                    className="hover:bg-slate-50 border-b border-slate-100"
                                                >
                                                    <TableCell className="text-[11px] text-slate-500">
                                                        {i + 1}
                                                    </TableCell>
                                                    <TableCell className="text-sm text-slate-900">
                                                        {sc.name}
                                                    </TableCell>
                                                    <TableCell className="text-xs text-slate-700 max-w-[160px] truncate">
                                                        {categoryMap[String(sc.category_id)] || "—"}
                                                    </TableCell>
                                                    <TableCell>{pill(sc.is_active)}</TableCell>
                                                    <TableCell className="text-right space-x-1">
                                                        <Button
                                                            size="icon"
                                                            variant="outline"
                                                            className="h-7 w-7 bg-white border-slate-300"
                                                            title="Edit"
                                                            onClick={() => handleEditSub(sc)}
                                                        >
                                                            <Pencil className="w-3 h-3" />
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="outline"
                                                            className="h-7 w-7 bg-white border-slate-300"
                                                            title="Toggle active"
                                                            onClick={() => toggleSubActive(sc)}
                                                        >
                                                            <ListTree className="w-3 h-3 rotate-90" />
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="outline"
                                                            className="h-7 w-7 bg-white border-rose-200 text-rose-700"
                                                            title="Delete"
                                                            onClick={() => handleDeleteSub(sc)}
                                                        >
                                                            <Trash2 className="w-3 h-3" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={5}
                                                    className="text-center text-xs text-slate-500 py-4"
                                                >
                                                    No sub categories found.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
