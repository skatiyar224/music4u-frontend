import React, { useEffect, useMemo, useState } from "react";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "@/components/ui/card";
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
import { Editor } from "@tinymce/tinymce-react";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    Search,
    FileText,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const headersAuth = { "X-ADMIN-AUTH": ADMIN_KEY };

/* ---------------- helpers ---------------- */

const slugify = (str) =>
    str
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

/* ---------------- Modal: Add / Edit Blog ---------------- */

function BlogFormModal({ open, onClose, initial, onSubmit, saving }) {
    const isEdit = Boolean(initial?.id);

    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [shortDesc, setShortDesc] = useState("");
    const [content, setContent] = useState("");
    const [keywords, setKeywords] = useState("");
    const [metaDesc, setMetaDesc] = useState("");
    const [isActive, setIsActive] = useState(true);
    const [image, setImage] = useState(null);

    useEffect(() => {
        if (!open) return;

        setTitle(initial?.title || "");
        setSlug(initial?.slug || "");
        setShortDesc(initial?.short_description || "");
        setContent(initial?.content || "");
        setKeywords(initial?.keywords || "");
        setMetaDesc(initial?.meta_description || "");
        setIsActive(initial?.is_active !== 0);
    }, [open, initial]);

    useEffect(() => {
        if (!isEdit) {
            setSlug(slugify(title));
        }
    }, [title, isEdit]);

    if (!open) return null;

    const submit = (e) => {
        e.preventDefault();

        if (!title.trim()) {
            toast.error("Title is required");
            return;
        }
        if (!content.trim()) {
            toast.error("Content is required");
            return;
        }

        onSubmit({
            id: initial?.id,
            title,
            featured_image: image,
            slug,
            short_description: shortDesc,
            content,
            keywords,
            meta_description: metaDesc,
            is_active: isActive ? 1 : 0,
        });
    };

    return (
        <div className="fixed inset-0 z-[1000] grid place-items-center bg-black/40 backdrop-blur-sm">
            <form
                onSubmit={submit}
                className="w-full max-w-5xl h-[95%] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl"
            >
                <div className="px-5 py-4 border-b bg-slate-50 flex justify-between items-center">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <FileText className="w-5 h-5 text-sky-600" />
                        {isEdit ? "Edit Blog" : "Add Blog"}
                    </h3>
                    <Button type="button" variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </div>

                <div className="px-5 py-5 space-y-4">
                    <div>
                        <Label>Title *</Label>
                        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
                    </div>

                    <div>
                        <Label>Featured Image</Label>
                        <Input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setImage(e.target.files?.[0] || null)}
                        />
                        {initial?.featured_image && (
                            <p className="text-xs text-slate-500 mt-1">
                                Current: {initial.featured_image}
                            </p>
                        )}
                    </div>

                    <div>
                        <Label>Slug</Label>
                        <Input value={slug} readOnly className="bg-slate-100" />
                    </div>

                    <div>
                        <Label>Short Description</Label>
                        <textarea
                            rows={2}
                            value={shortDesc}
                            onChange={(e) => setShortDesc(e.target.value)}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                        />
                    </div>

                    <div>
                        <Label>Content *</Label>

                        <Editor
                            apiKey={import.meta.env.VITE_TINYMCE_KEY}
                            value={content}
                            onEditorChange={(val) => setContent(val)}
                            init={{
                                height: 420,
                                menubar: true,

                                plugins: [
                                    "advlist", "autolink", "lists", "link", "image", "charmap",
                                    "preview", "anchor", "searchreplace", "visualblocks",
                                    "code", "fullscreen", "insertdatetime", "media", "table",
                                    "help", "wordcount", "emoticons", "codesample"
                                ],

                                /* ✅ THIS IS IMPORTANT */
                                block_formats:
                                    "Paragraph=p; Heading 1=h1; Heading 2=h2; Heading 3=h3; Heading 4=h4; Heading 5=h5; Heading 6=h6",

                                toolbar:
                                    "undo redo | blocks | bold italic underline strikethrough | " +
                                    "forecolor backcolor | alignleft aligncenter alignright alignjustify | " +
                                    "bullist numlist outdent indent | link image media table | " +
                                    "blockquote codesample | removeformat | fullscreen preview help",

                                content_style: `
            body {
                font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
                font-size: 14px;
            }
            h1 { font-size: 2em; }
            h2 { font-size: 1.6em; }
            h3 { font-size: 1.3em; }
        `,
                            }}
                        />

                        <p className="text-xs text-slate-500 mt-1">
                            Rich text editor enabled (HTML supported)
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label>Keywords (SEO)</Label>
                            <Input
                                value={keywords}
                                onChange={(e) => setKeywords(e.target.value)}
                                placeholder="music, songs, playlist"
                            />
                        </div>
                        <div>
                            <Label>Meta Description</Label>
                            <Input
                                value={metaDesc}
                                onChange={(e) => setMetaDesc(e.target.value)}
                                placeholder="SEO meta description"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Checkbox
                            checked={isActive}
                            onCheckedChange={(v) => setIsActive(Boolean(v))}
                        />
                        <Label>Active</Label>
                    </div>
                </div>

                <div className="px-5 py-4 border-t bg-slate-50 flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Blog"}
                    </Button>
                </div>
            </form>
        </div>
    );
}

/* ---------------- Page: BlogMaster ---------------- */

export default function BlogMaster() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [q, setQ] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const BLOG_IMG_BASE =
        `${import.meta.env.VITE_API_BASE_URL}/public/uploads/blogs_img/`;

    const load = async () => {
        setLoading(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            url.searchParams.set("q", "admin.blogs.list");
            if (q.trim()) url.searchParams.set("qtext", q);

            const res = await fetch(url, { headers: headersAuth });
            const data = await res.json();

            if (res.ok && data?.success) {
                setRows(Array.isArray(data.blogs) ? data.blogs : []);
            } else {
                toast.error(data?.message || "Failed to load blogs");
            }
        } catch {
            toast.error("Network error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const handleSubmit = async (payload) => {
        setSaving(true);
        try {
            const fd = new FormData();
            Object.entries(payload).forEach(([k, v]) => {
                if (v !== undefined && v !== null) fd.append(k, v);
            });

            const route = payload.id
                ? "admin.blog.update"
                : "admin.blog.create";

            const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
                method: "POST",
                headers: headersAuth,
                body: fd,
            });

            const data = await res.json();
            if (res.ok && data?.success) {
                toast.success(payload.id ? "Blog updated" : "Blog created");
                setOpenForm(false);
                setEditing(null);
                load();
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
        if (!confirm("Delete this blog permanently?")) return;

        try {
            const res = await fetch(`${API_BASE}/index.php?q=admin.blog.delete`, {
                method: "POST",
                headers: {
                    ...headersAuth,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ id }),
            });

            const data = await res.json();
            if (res.ok && data?.success) {
                toast.success("Blog deleted");
                setRows((prev) => prev.filter((b) => b.id !== id));
            } else {
                toast.error(data?.message || "Delete failed");
            }
        } catch {
            toast.error("Network error");
        }
    };

    const filtered = useMemo(() => {
        const term = q.toLowerCase();
        return rows.filter((r) =>
            `${r.title} ${r.slug} ${r.keywords || ""}`.toLowerCase().includes(term)
        );
    }, [rows, q]);

    return (
        <Card className="border border-slate-200 bg-white">
            <CardHeader className="border-b bg-slate-50">
                <div className="flex flex-col lg:flex-row justify-between gap-3">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-sky-600" />
                            Blog Master
                        </CardTitle>
                        <p className="text-sm text-slate-600">
                            Manage website blogs & articles
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <div className="relative">
                            <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-slate-400" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search blog..."
                                className="pl-8"
                            />
                        </div>

                        <Button variant="outline" onClick={load} disabled={loading}>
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
                            <Plus className="w-4 h-4 mr-2" /> Add Blog
                        </Button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="p-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Image</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Slug</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.length ? (
                            filtered.map((b, i) => (
                                <TableRow key={b.id}>
                                    <TableCell>{i + 1}</TableCell>
                                    <TableCell>
                                        <img
                                            src={BLOG_IMG_BASE + b.featured_image}
                                            className="w-12 h-12 object-cover rounded"
                                        /></TableCell>
                                    <TableCell className="font-medium">{b.title}</TableCell>
                                    <TableCell className="text-xs text-slate-600">
                                        {b.slug}
                                    </TableCell>
                                    <TableCell>
                                        {b.is_active ? (
                                            <span className="text-emerald-600 text-xs font-medium">
                                                Active
                                            </span>
                                        ) : (
                                            <span className="text-rose-600 text-xs font-medium">
                                                Inactive
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="space-x-2">
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                setEditing(b);
                                                setOpenForm(true);
                                            }}
                                        >
                                            <Pencil className="w-4 h-4 mr-1" />
                                            Edit
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onDelete(b.id)}
                                        >
                                            <Trash2 className="w-4 h-4 mr-1" />
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-6">
                                    No blogs found
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>

            <BlogFormModal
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
