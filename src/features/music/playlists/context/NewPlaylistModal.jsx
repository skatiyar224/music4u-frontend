import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePlaylist } from "../context/PlaylistContext";

const NewPlaylistModal = ({ open, onClose }) => {
    const { createPlaylist } = usePlaylist();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [desc, setDesc] = useState("");
    const [isPublic, setIsPublic] = useState(true);
    const [busy, setBusy] = useState(false);

    if (!open) return null;

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim() || busy) return;
        setBusy(true);
        try {
            const newId = await createPlaylist(
                name.trim(),
                desc.trim(),
                isPublic ? 1 : 0
            );

            // 🔍 DEBUG (ek baar check karne ke liye):
            console.log("New playlist id from context:", newId, typeof newId);

            // Safety ke liye numeric bana do
            const pid = Number(newId);
            if (!pid || Number.isNaN(pid)) {
                console.error("Invalid ID returned from createPlaylist:", newId);
                setBusy(false);
                return;
            }

            onClose?.();
            navigate(`/`);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="fixed inset-0 z-60">
            <div className="absolute inset-0 bg-black/60" onClick={onClose} />
            <div className="absolute left-1/2 top-1/2 w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#121212] p-5 text-white">
                <h3 className="text-xl font-semibold">Create Playlist</h3>
                <form onSubmit={onSubmit} className="mt-4 space-y-4">
                    <div>
                        <label className="mb-1 block text-sm">Name</label>
                        <input
                            autoFocus
                            className="w-full rounded border border-white/10 bg-black/40 px-3 py-2 outline-none"
                            placeholder="My Playlist"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm">
                            Description (optional)
                        </label>
                        <textarea
                            className="w-full rounded border border-white/10 bg-black/40 px-3 py-2 outline-none"
                            rows={3}
                            placeholder="Describe your vibe…"
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm">
                        <div>
                            <div className="font-medium">Make playlist public</div>
                            <div className="text-xs text-white/60">
                                Public playlists appear on Explore for other users.
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsPublic((v) => !v)}
                            className={`relative flex h-6 w-11 items-center rounded-full border transition ${isPublic
                                    ? "border-emerald-300 bg-emerald-500/80"
                                    : "border-white/30 bg-white/10"
                                }`}
                        >
                            <span
                                className={`h-5 w-5 transform rounded-full bg-white shadow transition ${isPublic
                                        ? "translate-x-[22px]"
                                        : "translate-x-[2px]"
                                    }`}
                            />
                        </button>
                    </div>

                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={busy}
                            className="rounded bg-white/10 px-4 py-2 hover:bg-white/15"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={busy || !name.trim()}
                            className="rounded bg-white px-4 py-2 font-semibold text-black hover:bg-white/90 disabled:opacity-50"
                        >
                            {busy ? "Creating…" : "Create"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NewPlaylistModal;
