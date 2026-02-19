import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const headers = { "X-ADMIN-AUTH": ADMIN_KEY };

export default function HomeSectionForm({ initial, onClose, onSaved }) {
    const [title, setTitle] = useState(initial?.title || "");
    const [slug, setSlug] = useState(initial?.slug || "");
    const [subtitle, setSubtitle] = useState(initial?.subtitle || "");
    const [sort, setSort] = useState(initial?.sort_order || 0);

    const save = async () => {
        const payload = { title, slug, subtitle, sort_order: sort, is_active: 1 };
        if (initial?.id) payload.id = initial.id;

        const route = initial
            ? "admin.home_section.update"
            : "admin.home_section.create";

        const res = await fetch(`${API_BASE}/index.php?q=${route}`, {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (data.success) {
            toast.success("Saved");
            onSaved();
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 grid place-items-center z-50">
            <Card className="w-full max-w-md p-5 space-y-4">
                <h3 className="text-lg font-semibold">
                    {initial ? "Edit Section" : "Add Section"}
                </h3>

                <Input placeholder="Title" value={title}
                    onChange={e => setTitle(e.target.value)} />

                <Input placeholder="Slug" value={slug}
                    onChange={e => setSlug(e.target.value)} />

                <Input placeholder="Subtitle" value={subtitle}
                    onChange={e => setSubtitle(e.target.value)} />

                <Input type="number" placeholder="Sort order"
                    value={sort} onChange={e => setSort(e.target.value)} />

                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={save}>Save</Button>
                </div>
            </Card>
        </div>
    );
}
