import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Plus, Settings, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";
import HomeSectionForm from "./HomeSectionForm";
import SectionRuleEditor from "./SectionRuleEditor";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const headers = { "X-ADMIN-AUTH": ADMIN_KEY };

export default function HomeSectionList() {
    const [sections, setSections] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [ruleFor, setRuleFor] = useState(null);

    /* ---------------- LOAD ---------------- */

    const load = useCallback(async () => {
        try {
            const res = await fetch(
                `${API_BASE}/index.php?q=admin.home_sections.list`,
                { headers }
            );
            const data = await res.json();
            if (data?.success && Array.isArray(data.sections)) {
                setSections(data.sections);
            } else {
                setSections([]);
            }
        } catch (e) {
            console.error(e);
            setSections([]);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    /* ---------------- DELETE ---------------- */

    const del = async (id) => {
        if (!id) return;
        if (!confirm("Delete this section?")) return;

        const res = await fetch(
            `${API_BASE}/index.php?q=admin.home_section.delete`,
            {
                method: "POST",
                headers: { ...headers, "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            }
        );

        const data = await res.json();
        if (data?.success) {
            toast.success("Section deleted");
            load();
        } else {
            toast.error("Delete failed");
        }
    };

    /* ---------------- HANDLERS ---------------- */

    const openAdd = () => {
        setEditing(null);
        setShowForm(true);
    };

    const openEdit = (section) => {
        if (!section) return;
        setEditing(section);
        setShowForm(true);
    };

    const openRules = (section) => {
        if (!section || !section.id) return;
        setRuleFor(section);
    };

    const closeRules = () => {
        setRuleFor(null);
    };

    /* ---------------- RENDER ---------------- */

    return (
        <Card>
            <CardHeader className="flex flex-row justify-between items-center">
                <h2 className="text-xl font-semibold">Home Sections</h2>
                <Button onClick={openAdd}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Section
                </Button>
            </CardHeader>

            <CardContent className="space-y-3">
                {sections.length === 0 && (
                    <div className="text-sm text-muted-foreground">
                        No sections created yet.
                    </div>
                )}

                {sections.map((s) => (
                    <div
                        key={s.id}
                        className="flex items-center justify-between border rounded-lg p-3"
                    >
                        <div>
                            <div className="font-medium">
                                {s.title || "Untitled Section"}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                slug: {s.slug || "-"}
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openEdit(s)}
                            >
                                <Pencil className="w-4 h-4" />
                            </Button>

                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => openRules(s)}
                            >
                                <Settings className="w-4 h-4" />
                            </Button>

                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => del(s.id)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </CardContent>

            {/* -------- MODALS -------- */}

            {showForm && (
                <HomeSectionForm
                    initial={editing}
                    onClose={() => setShowForm(false)}
                    onSaved={() => {
                        setShowForm(false);
                        load();
                    }}
                />
            )}

            {/* 🔥 SAFE: ruleFor guard */}
            {ruleFor && ruleFor.id && (
                <SectionRuleEditor
                    section={ruleFor}
                    onClose={closeRules}
                />
            )}
        </Card>
    );
}
