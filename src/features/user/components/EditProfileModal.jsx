// src/features/user/components/EditProfileModal.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useUserProfile } from "../context/UserProfileContext";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// shadcn/ui components (adjust the import path alias if different in your project)
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

import { AtSign, Globe, MapPin, Upload, X } from "lucide-react";

/* ---------- utilities ---------- */
const readAsDataURL = (file) =>
    new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = rej;
        fr.readAsDataURL(file);
    });

// Accept both with/without scheme; normalize to https:// if missing
const normalizeUrl = (value) => {
    if (!value) return "";
    try {
        const hasScheme = /^https?:\/\//i.test(value);
        const u = new URL(hasScheme ? value : `https://${value}`);
        return u.toString();
    } catch {
        return value;
    }
};

/* ---------- validation schema ---------- */
const schema = z.object({
    name: z.string().trim().min(1, "Name is required").max(60, "Max 60 characters"),
    username: z
        .string()
        .trim()
        .regex(/^[a-z0-9_]{3,20}$/i, "3–20 chars: letters, numbers, underscores"),
    bio: z.string().max(160, "Max 160 characters").optional().default(""),
    location: z.string().max(60, "Max 60 characters").optional().default(""),
    website: z
        .string()
        .optional()
        .transform((v) => (v ? normalizeUrl(v) : "")),
});

function useObjectUrl(file) {
    const url = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
    useEffect(() => () => url && URL.revokeObjectURL(url), [url]);
    return url;
}

/* ---------- FileDrop (simple, neutral) ---------- */
function FileDrop({ label, file, onFile, hint }) {
    const inputRef = useRef(null);
    const preview = useObjectUrl(file);
    const [over, setOver] = useState(false);

    const openPicker = () => inputRef.current?.click();

    const onDrop = (e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f && f.type.startsWith("image/")) onFile(f);
    };

    return (
        <div className="space-y-2">
            <Label>{label}</Label>
            <div
                className={[
                    "rounded-lg border border-dashed transition-colors",
                    over ? "border-muted-foreground/50 bg-muted/40" : "border-border bg-muted/30",
                    "p-3 sm:p-4 cursor-pointer",
                ].join(" ")}
                role="button"
                tabIndex={0}
                onClick={openPicker}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && openPicker()}
                onDragOver={(e) => {
                    e.preventDefault();
                    setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={onDrop}
            >
                <div className="flex items-center gap-3">
                    <div className="h-12 w-12 grid place-items-center rounded-md bg-background border">
                        {preview ? (
                            <img src={preview} alt="Preview" className="h-12 w-12 object-cover rounded-md" />
                        ) : (
                            <Upload size={18} className="text-muted-foreground" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <div className="text-sm truncate">
                            {file ? file.name : "Click or drag an image here"}
                        </div>
                        <div className="text-xs text-muted-foreground">{hint || "PNG, JPG, WEBP · up to ~5MB"}</div>
                    </div>

                    {file && (
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="ml-auto"
                            onClick={(e) => {
                                e.stopPropagation();
                                onFile(null);
                            }}
                        >
                            <X className="h-4 w-4" />
                            <span className="sr-only">Remove</span>
                        </Button>
                    )}
                </div>

                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => onFile(e.target.files?.[0] || null)}
                />
            </div>
        </div>
    );
}

/* ---------- Main Component ---------- */
const EditProfileModal = ({ open, onClose }) => {
    const { profile, updateProfile } = useUserProfile();

    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            name: profile.name || "",
            username: profile.username || "",
            bio: profile.bio || "",
            location: profile.location || "",
            website: profile.website || "",
        },
        mode: "onChange",
    });

    const [avatarFile, setAvatarFile] = useState(null);
    const [coverFile, setCoverFile] = useState(null);
    const [saving, setSaving] = useState(false);

    // Update form values when profile changes or modal re-opens
    useEffect(() => {
        if (!open) return;
        form.reset({
            name: profile.name || "",
            username: profile.username || "",
            bio: profile.bio || "",
            location: profile.location || "",
            website: profile.website || "",
        });
        setAvatarFile(null);
        setCoverFile(null);
    }, [open, profile, form]);

    const bioValue = form.watch("bio") || "";
    const bioMax = 160;

    const onSubmit = async (values) => {
        setSaving(true);
        try {
            const patch = {
                ...values,
                website: normalizeUrl(values.website || ""),
            };
            if (avatarFile) patch.avatarUrl = await readAsDataURL(avatarFile);
            if (coverFile) patch.coverUrl = await readAsDataURL(coverFile);

            updateProfile(patch);
            onClose?.();
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => (!v ? onClose?.() : null)}>
            <DialogContent
                className="sm:max-w-2xl gap-0 p-0"
                // prevent closing when clicking inside content
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                <DialogHeader className="px-6 py-5">
                    <DialogTitle>Edit profile</DialogTitle>
                    <DialogDescription>Update your public information.</DialogDescription>
                </DialogHeader>
                <Separator />
                {/* scroll body */}
                <ScrollArea className="max-h-[70vh]">
                    <form id="edit-profile-form" onSubmit={form.handleSubmit(onSubmit)} className="px-6 py-5 space-y-5">
                        {/* Top identity row */}
                        <div className="flex items-start gap-4">
                            <Avatar className="h-16 w-16 rounded-xl border">
                                <AvatarImage src={profile.avatarUrl || ""} alt={profile.name || "User"} />
                                <AvatarFallback className="rounded-xl">{(profile.name || "U").slice(0, 1)}</AvatarFallback>
                            </Avatar>
                            <div className="grid gap-2">
                                <div className="text-sm text-muted-foreground">Public profile</div>
                                <Badge variant="secondary" className="w-fit">Changes are visible to others</Badge>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name<span className="text-destructive"> *</span></Label>
                                <Input
                                    id="name"
                                    placeholder="Your name"
                                    maxLength={60}
                                    {...form.register("name")}
                                />
                                <p className="text-xs text-destructive">{form.formState.errors.name?.message}</p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-muted-foreground">
                                        <AtSign className="h-4 w-4" />
                                    </span>
                                    <Input
                                        id="username"
                                        placeholder="username"
                                        className="pl-8"
                                        maxLength={20}
                                        {...form.register("username")}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    3–20 chars: letters, numbers, underscores
                                </p>
                                <p className="text-xs text-destructive">{form.formState.errors.username?.message}</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="bio">Bio</Label>
                            <Textarea
                                id="bio"
                                placeholder="Tell people a bit about you…"
                                rows={4}
                                maxLength={bioMax}
                                {...form.register("bio")}
                            />
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-muted-foreground">Max {bioMax} characters</p>
                                <p className="text-xs text-muted-foreground">{bioValue.length}/{bioMax}</p>
                            </div>
                            <p className="text-xs text-destructive">{form.formState.errors.bio?.message}</p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="location">Location</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-muted-foreground">
                                        <MapPin className="h-4 w-4" />
                                    </span>
                                    <Input
                                        id="location"
                                        placeholder="e.g., Mumbai, IN"
                                        className="pl-8"
                                        maxLength={60}
                                        {...form.register("location")}
                                    />
                                </div>
                                <p className="text-xs text-destructive">{form.formState.errors.location?.message}</p>
                            </div>

                            {/* <div className="space-y-2">
                                <Label htmlFor="website">Website</Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-muted-foreground">
                                        <Globe className="h-4 w-4" />
                                    </span>
                                    <Input
                                        id="website"
                                        inputMode="url"
                                        placeholder="https://example.com"
                                        className="pl-8"
                                        {...form.register("website")}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Include https:// — we’ll normalize it if missing.
                                </p>
                                <p className="text-xs text-destructive">{form.formState.errors.website?.message}</p>
                            </div> */}
                        </div>

                        {/* Media */}
                        {/* <div className="grid md:grid-cols-2 gap-4">
                            <FileDrop label="Avatar" file={avatarFile} onFile={setAvatarFile} hint="Square image recommended" />
                            <FileDrop label="Cover" file={coverFile} onFile={setCoverFile} hint="Wide image recommended" />
                        </div> */}
                    </form>
                </ScrollArea>
                <Separator />
                <DialogFooter className="px-6 py-4">
                    <Button type="button" variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        form="edit-profile-form"
                        disabled={saving || !form.formState.isValid}
                    >
                        {saving ? "Saving…" : "Save changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default EditProfileModal;
