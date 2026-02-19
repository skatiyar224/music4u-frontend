import React, { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const headers = { "X-ADMIN-AUTH": ADMIN_KEY };

/* ---------- LEGACY OPTIONS ---------- */

const LEGACY_FIELDS = [
    "category_id",
    "sub_category_id",
    "language",
    "year",
    "type",
    "origin",
    "duration_seconds",
    "keywords",
];

const OPERATORS = ["=", ">", "<", ">=", "<=", "LIKE"];

export default function SectionRuleEditor({ section, onClose }) {
    if (!section?.id) return null;

    /* ---------- STATE ---------- */

    const [rules, setRules] = useState([]);

    // advanced
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [categoryId, setCategoryId] = useState("");
    const [selectedSubs, setSelectedSubs] = useState([]);
    const [yearFrom, setYearFrom] = useState("");
    const [language, setLanguage] = useState("");
    const [keywords, setKeywords] = useState("");

    // legacy
    const [legacyField, setLegacyField] = useState("language");
    const [legacyOp, setLegacyOp] = useState("=");
    const [legacyValue, setLegacyValue] = useState("");

    /* ---------- LOAD META ---------- */

    useEffect(() => {
        fetch(`${API_BASE}/index.php?q=admin.music_categories.list`, { headers })
            .then(r => r.json())
            .then(d => setCategories(d.categories || []));
    }, []);

    useEffect(() => {
        if (!categoryId) return;
        fetch(
            `${API_BASE}/index.php?q=admin.music_sub_categories.list&category_id=${categoryId}`,
            { headers }
        )
            .then(r => r.json())
            .then(d => setSubCategories(d.sub_categories || []));
    }, [categoryId]);

    /* ---------- LOAD RULES ---------- */

    const loadRules = useCallback(async () => {
        const res = await fetch(
            `${API_BASE}/index.php?q=admin.home_section.rules&section_id=${section.id}`,
            { headers }
        );
        const data = await res.json();
        setRules(data.rules || []);
    }, [section.id]);

    useEffect(() => {
        loadRules();
    }, [loadRules]);

    /* ---------- API HELPERS ---------- */

    const addRule = async (field, operator, value) => {
        await fetch(`${API_BASE}/index.php?q=admin.home_section.rule.add`, {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({
                section_id: section.id,
                field,
                operator,
                value,
            }),
        });
    };

    const deleteRule = async (id) => {
        await fetch(`${API_BASE}/index.php?q=admin.home_section.rule.delete`, {
            method: "POST",
            headers: { ...headers, "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        });
        loadRules();
    };

    /* ---------- ADVANCED SAVE ---------- */

    const saveAdvancedRules = async () => {
        if (!categoryId) {
            toast.error("Category is required");
            return;
        }

        await addRule("category_id", "=", categoryId);

        for (const sid of selectedSubs) {
            await addRule("sub_category_id", "=", sid);
        }

        if (yearFrom) await addRule("year", ">=", yearFrom);
        if (language) await addRule("language", "=", language);

        if (keywords) {
            keywords.split(",").forEach(k => {
                if (k.trim()) addRule("keywords", "LIKE", k.trim());
            });
        }

        toast.success("Advanced rules added");
        loadRules();
    };

    /* ---------- LEGACY SAVE ---------- */

    const saveLegacyRule = async () => {
        if (!legacyValue.trim()) {
            toast.error("Value required");
            return;
        }

        await addRule(legacyField, legacyOp, legacyValue);
        setLegacyValue("");
        toast.success("Legacy rule added");
        loadRules();
    };

    /* ---------- UI ---------- */

    return (
        <div className="fixed inset-0 bg-black/60 grid place-items-center z-50">
            <Card className="w-full h-screen overflow-y-auto max-w-3xl p-6 space-y-6">

                <h3 className="text-lg font-semibold">
                    Section Rules – {section.title}
                </h3>

                {/* ================= CURRENT RULES ================= */}
                <div className="space-y-2">
                    <h4 className="font-medium text-sm">Existing Rules</h4>

                    {rules.length === 0 && (
                        <div className="text-sm text-muted-foreground">
                            No rules added yet
                        </div>
                    )}

                    {rules.map(r => (
                        <div
                            key={r.id}
                            className="flex items-center justify-between border rounded px-3 py-1"
                        >
                            <span className="text-sm">
                                {r.field} {r.operator} {r.value}
                            </span>
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => deleteRule(r.id)}
                            >
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    ))}
                </div>

                {/* ================= ADVANCED RULES ================= */}
                <div className="border-t pt-4 space-y-4">
                    <h4 className="font-medium">Advanced Rules (Recommended)</h4>

                    {/* CATEGORY */}
                    <div>
                        <label className="text-sm">Category</label>
                        <select
                            className="w-full border rounded px-2 py-1 mt-1"
                            value={categoryId}
                            onChange={e => {
                                setCategoryId(e.target.value);
                                setSelectedSubs([]);
                            }}
                        >
                            <option value="">Select category</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* SUB CATEGORY */}
                    {subCategories.length > 0 && (
                        <div>
                            <label className="text-sm">Sub Categories</label>
                            <div className="grid grid-cols-4 gap-2 mt-2">
                                {subCategories.map(sc => (
                                    <label key={sc.id} className="flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={selectedSubs.includes(sc.id)}
                                            onChange={() =>
                                                setSelectedSubs(prev =>
                                                    prev.includes(sc.id)
                                                        ? prev.filter(x => x !== sc.id)
                                                        : [...prev, sc.id]
                                                )
                                            }
                                        />
                                        {sc.name}
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-sm">Year From</label>
                            <Input value={yearFrom} onChange={e => setYearFrom(e.target.value)} />
                        </div>
                        <div>
                            <label className="text-sm">Language</label>
                            <Input value={language} onChange={e => setLanguage(e.target.value)} />
                        </div>
                    </div>

                    <div>
                        <label className="text-sm">Keywords</label>
                        <Input
                            placeholder="romantic, love, sad"
                            value={keywords}
                            onChange={e => setKeywords(e.target.value)}
                        />
                    </div>

                    <Button onClick={saveAdvancedRules}>
                        <Plus className="w-4 h-4 mr-1" />
                        Add Advanced Rules
                    </Button>
                </div>

                {/* ================= LEGACY RULES ================= */}
                <div className="border-t pt-4 space-y-3">
                    <h4 className="font-medium">Legacy Rule (Manual)</h4>

                    <div className="flex gap-2">
                        <select
                            value={legacyField}
                            onChange={e => setLegacyField(e.target.value)}
                            className="border rounded px-2 py-1 text-sm"
                        >
                            {LEGACY_FIELDS.map(f => (
                                <option key={f} value={f}>{f}</option>
                            ))}
                        </select>

                        <select
                            value={legacyOp}
                            onChange={e => setLegacyOp(e.target.value)}
                            className="border rounded px-2 py-1 text-sm"
                        >
                            {OPERATORS.map(o => (
                                <option key={o} value={o}>{o}</option>
                            ))}
                        </select>

                        <Input
                            placeholder="value"
                            value={legacyValue}
                            onChange={e => setLegacyValue(e.target.value)}
                        />

                        <Button onClick={saveLegacyRule}>
                            <Plus className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <Button variant="outline" onClick={onClose}>
                        Close
                    </Button>
                </div>
            </Card>
        </div>
    );
}
