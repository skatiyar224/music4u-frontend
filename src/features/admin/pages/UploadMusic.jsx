import React, { useMemo, useState } from "react";

const LS_KEY = "admin_uploaded_tracks";

const readAsDataURL = (file) =>
    new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => res(fr.result);
        fr.onerror = rej;
        fr.readAsDataURL(file);
    });

const UploadMusic = () => {
    const [name, setName] = useState("");
    const [artist, setArtist] = useState("");
    const [album, setAlbum] = useState("");
    const [audio, setAudio] = useState(null);
    const [cover, setCover] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const tracks = useMemo(() => {
        try {
            const raw = localStorage.getItem(LS_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    }, [saving]); // refresh after save

    const onSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!name || !artist || !audio) {
            setError("Song name, artist, and audio file are required.");
            return;
        }
        setSaving(true);
        try {
            const audioUrl = await readAsDataURL(audio);
            const coverUrl = cover ? await readAsDataURL(cover) : null;
            const payload = {
                id: Date.now().toString(),
                name,
                artist,
                album,
                audioUrl,
                coverUrl,
                createdAt: new Date().toISOString(),
            };
            const prev = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
            localStorage.setItem(LS_KEY, JSON.stringify([payload, ...prev]));
            // reset form
            setName(""); setArtist(""); setAlbum(""); setAudio(null); setCover(null);
        } catch (err) {
            setError("Failed to read files.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Upload Music</h2>

            <form onSubmit={onSubmit} className="grid md:grid-cols-2 gap-4 bg-white/5 border border-white/10 p-4 rounded-xl">
                <div>
                    <label className="block text-sm mb-1">Song Name *</label>
                    <input className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 outline-none"
                        value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm mb-1">Artist *</label>
                    <input className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 outline-none"
                        value={artist} onChange={(e) => setArtist(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm mb-1">Album</label>
                    <input className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 outline-none"
                        value={album} onChange={(e) => setAlbum(e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm mb-1">Audio File (mp3/wav) *</label>
                    <input type="file" accept="audio/*" onChange={(e) => setAudio(e.target.files?.[0] || null)} className="block w-full text-sm" />
                </div>
                <div className="md:col-span-2">
                    <label className="block text-sm mb-1">Cover Image (optional)</label>
                    <input type="file" accept="image/*" onChange={(e) => setCover(e.target.files?.[0] || null)} className="block w-full text-sm" />
                </div>

                {error && <p className="md:col-span-2 text-red-400 text-sm">{error}</p>}

                <div className="md:col-span-2">
                    <button disabled={saving} className="px-4 py-2 rounded bg-white text-black font-semibold hover:bg-white/90 disabled:opacity-50">
                        {saving ? "Saving…" : "Upload"}
                    </button>
                </div>
            </form>

            <div>
                <h3 className="font-semibold mb-3">Uploaded Tracks ({tracks.length})</h3>
                {tracks.length === 0 ? (
                    <div className="text-white/60">No uploads yet.</div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {tracks.map(t => (
                            <div key={t.id} className="rounded-xl border border-white/10 bg-white/5 p-3">
                                <div className="flex items-center gap-3">
                                    <img src={t.coverUrl || "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'/>"} alt=""
                                        className="w-14 h-14 object-cover rounded" />
                                    <div>
                                        <div className="font-semibold">{t.name}</div>
                                        <div className="text-xs text-white/70">{t.artist}{t.album ? ` • ${t.album}` : ""}</div>
                                    </div>
                                </div>
                                <audio controls src={t.audioUrl} className="mt-3 w-full" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UploadMusic;
