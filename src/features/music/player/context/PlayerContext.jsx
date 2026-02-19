import { createContext, useEffect, useRef, useState, useCallback, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { listSongs, API_BASE, getJSON } from "@/features/music/lib/api";
import { toPublicUrl } from "@/features/music/lib/media";
import { getCurrentUserId } from "@/features/music/lib/session";

export const PlayerContext = createContext();
const SOURCE = { LIB: "LIB", ALBUM: "ALBUM", GENRE: "GENRE" };

const normalizeSong = (row) => ({
    id: Number(row.id),
    name: row.name,
    desc: row.description || row.artist || "",
    image: toPublicUrl(row.image_path),
    file: toPublicUrl(row.file_path),
    duration: row.duration_seconds ? Number(row.duration_seconds) : null,
});

const getResumeApi = async (userId) => {
    const url = new URL(`${API_BASE}/index.php`);
    url.searchParams.set("q", "user.resume.get");
    url.searchParams.set("user_id", String(userId));
    const data = await getJSON(url.toString());
    return data?.resume || null;
};

const saveProgressApi = async ({ userId, songId, position }) => {
    try {
        const res = await fetch(`${API_BASE}/index.php?q=user.play.progress`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: userId,
                song_id: songId,
                position_seconds: Math.max(0, Math.floor(position || 0)),
            }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data?.success === false) {
            console.warn("progress failed:", res.status, data);
        }
    } catch (e) {
        console.warn("progress network error:", e);
    }
};

/* ---------- Local fallback (LS) ---------- */
const LS_RESUME_KEY = "player.resume.v1";
const writeResumeLS = ({ songId, position, wasPlaying }) => {
    try {
        localStorage.setItem(
            LS_RESUME_KEY,
            JSON.stringify({
                songId: Number(songId) || 0,
                position: Math.max(0, Math.floor(position || 0)),
                wasPlaying: !!wasPlaying,
                ts: Date.now(),
            })
        );
    } catch { }
};
const readResumeLS = () => {
    try {
        const raw = localStorage.getItem(LS_RESUME_KEY);
        if (!raw) return null;
        const o = JSON.parse(raw);
        if (!o?.songId) return null;
        return o;
    } catch {
        return null;
    }
};

/* ---------- Force seek helper ---------- */
const forceSeekTo = (el, pos, maxTries = 30, intervalMs = 60) =>
    new Promise((resolve) => {
        let tries = 0;
        const tick = () => {
            if (!el) return resolve(false);
            const haveMeta = el.readyState >= 1;
            if (haveMeta) {
                try { el.currentTime = pos; } catch { }
                const ok = Math.abs((el.currentTime || 0) - pos) < 0.4;
                if (ok || tries >= maxTries) return resolve(ok);
            }
            tries++;
            setTimeout(tick, intervalMs);
        };
        tick();
    });

export const PlayerContextProvider = (props) => {
    const location = useLocation();
    const onAuthScreens = /^\/(login|register|pricing|admin\/login)/.test(location.pathname);
    const audioRef = useRef();
    const seekBg = useRef();
    const seekBar = useRef();

    // 🔹 Complete library of songs (stable order = "Home")
    const [library, setLibrary] = useState([]);
    // 🔹 Active queue the player uses for prev/next (can be album or library)
    const [queue, setQueue] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [playerStatus, setPlayerStatus] = useState(false);
    const [loadingTracks, setLoadingTracks] = useState(true);
    const [showPlayer, setShowPlayer] = useState(false);

    const [isShuffle, setIsShuffle] = useState(false);
    const [isLoop, setIsLoop] = useState(false);
    const [volume, setVolume] = useState(0.8);

    const historyRef = useRef([]);
    const lastSentRef = useRef(0);

    const resumePosRef = useRef(null);
    const resumeAutoRef = useRef(true);
    const resumeArmedRef = useRef(false);

    // just for debugging/awareness (not used in UI)
    const queueSourceRef = useRef({ type: "library", key: "all" }); // {type:'library'|'album', key}

    const [time, setTime] = useState({
        currentTime: { second: 0, minute: 0 },
        totalTime: { second: 0, minute: 0 },
    });

    const idToIndex = useMemo(() => {
        const m = new Map();
        queue.forEach((t, i) => m.set(t.id, i));
        return m;
    }, [queue]);

    const track = queue[currentIndex] || {
        id: 0,
        name: "Loading…",
        desc: "",
        image: "",
        file: "",
    };

    /* ---- Bind <audio> src when track.file changes ---- */
    useEffect(() => {
        const el = audioRef.current;
        if (!el || !track?.file) return;
        if (el.src !== track.file) {
            el.preload = "auto";
            el.src = track.file;
            try { el.load(); } catch { }
            resumeArmedRef.current = true;
        }
    }, [track.file]);

    /* ---- Initial load: library + set default queue = library + resume ---- */
    useEffect(() => {
        if (onAuthScreens) {
            // login/register pe songs load mat karo
            setLoadingTracks(false);
            return;
        }
        let mounted = true;
        (async () => {
            try {
                setLoadingTracks(true);
                const uid = getCurrentUserId();

                const [rows, resume] = await Promise.all([
                    listSongs(""),
                    uid ? getResumeApi(uid) : Promise.resolve(null),
                ]);
                if (!mounted) return;

                const normalized = (rows || []).map(normalizeSong).filter((s) => !!s.file);
                setLibrary(normalized);
                setQueue(normalized);                 // default queue = library
                queueSourceRef.current = { type: "library", key: "all" };

                // try to resume
                let initIndex = 0;
                let resumePos = null;
                let auto = true;

                if (resume?.id) {
                    const idx = normalized.findIndex((s) => s.id === Number(resume.id));
                    if (idx !== -1) {
                        initIndex = idx;
                        resumePos = Math.max(0, Number(resume.last_position_seconds || 0));
                        setShowPlayer(true);
                    }
                } else {
                    const ls = readResumeLS();
                    if (ls?.songId) {
                        const idx = normalized.findIndex((s) => s.id === Number(ls.songId));
                        if (idx !== -1) {
                            initIndex = idx;
                            resumePos = Math.max(0, Number(ls.position || 0));
                            auto = !!ls.wasPlaying || true;
                            setShowPlayer(true);
                        }
                    }
                }

                setCurrentIndex(initIndex);
                if (resumePos != null) {
                    resumePosRef.current = resumePos;
                    resumeAutoRef.current = auto;
                    resumeArmedRef.current = true;
                    setTime((t) => ({
                        currentTime: {
                            minute: Math.floor(resumePos / 60),
                            second: Math.floor(resumePos % 60),
                        },
                        totalTime: t.totalTime,
                    }));
                }

                setTimeout(() => {
                    if (audioRef.current) {
                        audioRef.current.volume = volume;
                        audioRef.current.loop = isLoop;
                    }
                }, 0);
            } finally {
                if (mounted) setLoadingTracks(false);
            }
        })();
        return () => { mounted = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* ---- Apply resume reliably ---- */
    useEffect(() => {
        const el = audioRef.current;
        if (!el) return;
        if (!resumeArmedRef.current) return;
        const pos = resumePosRef.current;
        if (pos == null) return;

        let done = false;
        const apply = async () => {
            if (done) return;
            const ok = await forceSeekTo(el, pos);
            if (ok) {
                try {
                    const dur = Number(el.duration || 0);
                    if (seekBar.current && dur > 0) {
                        seekBar.current.style.width = Math.min(100, Math.floor((pos / dur) * 100)) + "%";
                    }
                    setTime({
                        currentTime: { minute: Math.floor(pos / 60), second: Math.floor(pos % 60) },
                        totalTime: { minute: Math.floor(dur / 60), second: Math.floor(dur % 60) },
                    });
                } catch { }

                if (resumeAutoRef.current) {
                    try { await el.play(); setPlayerStatus(true); } catch { setPlayerStatus(false); }
                } else {
                    setPlayerStatus(false);
                }
                done = true;
                resumeArmedRef.current = false;
                resumePosRef.current = null;
                resumeAutoRef.current = false;
            }
        };

        const onMeta = () => apply();
        const onCanPlay = () => apply();
        el.addEventListener("loadedmetadata", onMeta);
        el.addEventListener("canplay", onCanPlay);
        const timer = setTimeout(() => apply(), 700);

        return () => {
            clearTimeout(timer);
            el.removeEventListener("loadedmetadata", onMeta);
            el.removeEventListener("canplay", onCanPlay);
        };
    }, [currentIndex, track.file]);

    /* ---- Basic controls ---- */
    const play = () => { audioRef.current?.play(); setPlayerStatus(true); };

    const pause = () => {
        audioRef.current?.pause();
        setPlayerStatus(false);
        try {
            const uid = getCurrentUserId();
            if (uid && track?.id && audioRef.current) {
                const pos = audioRef.current.currentTime;
                saveProgressApi({ userId: uid, songId: Number(track.id), position: pos });
                writeResumeLS({ songId: track.id, position: pos, wasPlaying: false });
            }
        } catch { }
    };

    const flushProgressNow = useCallback(() => {
        try {
            const uid = getCurrentUserId();
            if (!uid || !track?.id || !audioRef.current) return;
            const pos = audioRef.current.currentTime || 0;
            saveProgressApi({ userId: uid, songId: Number(track.id), position: pos });
            writeResumeLS({ songId: track.id, position: pos, wasPlaying: playerStatus });
        } catch { }
    }, [track?.id, playerStatus]);

    /* ---- Queue helpers ---- */
    const setQueueToLibrary = useCallback(() => {
        setQueue(library);
        queueSourceRef.current = { type: "library", key: "all" };
    }, [library]);

    const playFromLibrary = useCallback((songId) => {
        flushProgressNow();
        setQueueToLibrary();
        const idx = library.findIndex((s) => s.id === Number(songId));
        if (idx === -1) return;
        const nextId = library[idx]?.id;
        setCurrentIndex(idx);
        resumePosRef.current = 0;
        resumeAutoRef.current = true;
        resumeArmedRef.current = true;
        setShowPlayer(true);
        setTimeout(() => {
            audioRef.current?.play();
            setPlayerStatus(true);
            if (nextId) writeResumeLS({ songId: nextId, position: 0, wasPlaying: true });
        }, 0);
    }, [library, flushProgressNow, setQueueToLibrary]);

    const playAlbumQueue = useCallback((albumId, songIdsOrder = [], startSongId) => {
        flushProgressNow();
        // Build queue based on album order using library
        const ordered = (songIdsOrder || [])
            .map((sid) => library.find((s) => s.id === Number(sid)))
            .filter(Boolean);
        const q = ordered.length ? ordered : library;
        setQueue(q);
        queueSourceRef.current = { type: "album", key: String(albumId) };

        const startId = Number(startSongId) || (q[0]?.id ?? 0);
        const idx = q.findIndex((s) => s.id === startId);
        const safeIdx = idx === -1 ? 0 : idx;

        const nextId = q[safeIdx]?.id;
        setCurrentIndex(safeIdx);
        resumePosRef.current = 0;
        resumeAutoRef.current = true;
        resumeArmedRef.current = true;
        setShowPlayer(true);
        setTimeout(() => {
            audioRef.current?.play();
            setPlayerStatus(true);
            if (nextId) writeResumeLS({ songId: nextId, position: 0, wasPlaying: true });
        }, 0);
    }, [library, flushProgressNow]);

    const playGenreQueue = useCallback((genreId, list, startSongId) => {
        flushProgressNow();

        // list -> ids -> library objects (so that .file/.image present)
        const ids = Array.isArray(list) ? list.map(s => Number(s.id)) : [];
        const ordered = ids
            .map((sid) => library.find((s) => s.id === sid))
            .filter(Boolean);

        const q = ordered.length ? ordered : library;
        setQueue(q);
        queueSourceRef.current = { type: "genre", key: String(genreId) };

        const startId = Number(startSongId) || (q[0]?.id ?? 0);
        const idx = q.findIndex((s) => s.id === startId);
        const safeIdx = idx === -1 ? 0 : idx;

        const nextId = q[safeIdx]?.id;
        setCurrentIndex(safeIdx);
        // start from 0 (or keep last position if you want, but genre click usually fresh start)
        resumePosRef.current = 0;
        resumeAutoRef.current = true;
        resumeArmedRef.current = true;
        setShowPlayer(true);

        setTimeout(() => {
            audioRef.current?.play();
            setPlayerStatus(true);
            if (nextId) writeResumeLS({ songId: nextId, position: 0, wasPlaying: true });
        }, 0);
    }, [library, flushProgressNow]);

    const playPlaylistQueue = useCallback((playlistId, listOrIds, startSongId) => {
        flushProgressNow();

        // Accept either [{id:..}, ...] or [id, id, ...]
        const ids = Array.isArray(listOrIds)
            ? listOrIds.map(x => (typeof x === "object" ? Number(x.id) : Number(x)))
            : [];

        const ordered = ids.map(sid => library.find(s => s.id === sid)).filter(Boolean);
        const q = ordered.length ? ordered : library;

        setQueue(q);
        queueSourceRef.current = { type: "playlist", key: String(playlistId) };

        const startId = Number(startSongId) || (q[0]?.id ?? 0);
        const idx = q.findIndex(s => s.id === startId);
        const safeIdx = idx === -1 ? 0 : idx;

        const nextId = q[safeIdx]?.id;
        setCurrentIndex(safeIdx);
        resumePosRef.current = 0;
        resumeAutoRef.current = true;
        resumeArmedRef.current = true;
        setShowPlayer(true);

        setTimeout(() => {
            audioRef.current?.play();
            setPlayerStatus(true);
            if (nextId) writeResumeLS({ songId: nextId, position: 0, wasPlaying: true });
        }, 0);
    }, [library, flushProgressNow]);

    // Default playWithId uses current queue
    const playWithId = (songId) => {
        flushProgressNow();
        const idx = idToIndex.get(Number(songId));
        if (idx == null) return;
        if (idx !== currentIndex) {
            const curr = queue[currentIndex];
            if (curr) historyRef.current.push(curr.id);
            setCurrentIndex(idx);
            resumePosRef.current = 0;
            resumeAutoRef.current = true;
            resumeArmedRef.current = true;
            setShowPlayer(true);
            setTimeout(() => {
                audioRef.current?.play();
                setPlayerStatus(true);
                writeResumeLS({ songId, position: 0, wasPlaying: true });
            }, 0);
        } else {
            if (playerStatus) pause(); else { setShowPlayer(true); play(); }
        }
    };

    const getRandomIndex = useCallback(() => {
        if (queue.length <= 1) return currentIndex;
        let i;
        do { i = Math.floor(Math.random() * queue.length); } while (i === currentIndex);
        return i;
    }, [queue.length, currentIndex]);

    const previous = useCallback(() => {
        flushProgressNow();
        if (!queue.length) return;
        setShowPlayer(true);
        if (historyRef.current.length > 0) {
            const prevId = historyRef.current.pop();
            const idx = idToIndex.get(prevId);
            if (idx != null) {
                setCurrentIndex(idx);
                resumePosRef.current = 0;
                resumeAutoRef.current = true;
                resumeArmedRef.current = true;
                setTimeout(() => {
                    audioRef.current?.play();
                    setPlayerStatus(true);
                    writeResumeLS({ songId: prevId, position: 0, wasPlaying: true });
                }, 0);
            }
            return;
        }
        const idx = (currentIndex - 1 + queue.length) % queue.length;
        const nextId = queue[idx]?.id;
        setCurrentIndex(idx);
        resumePosRef.current = 0;
        resumeAutoRef.current = true;
        resumeArmedRef.current = true;
        setTimeout(() => {
            audioRef.current?.play();
            setPlayerStatus(true);
            if (nextId) writeResumeLS({ songId: nextId, position: 0, wasPlaying: true });
        }, 0);
    }, [currentIndex, queue.length, idToIndex, flushProgressNow, queue]);

    const next = useCallback(() => {
        flushProgressNow();
        if (!queue.length) return;
        setShowPlayer(true);
        let idx = currentIndex;
        if (isShuffle) idx = getRandomIndex();
        else idx = (currentIndex + 1) % queue.length;
        const nextId = queue[idx]?.id;
        setCurrentIndex(idx);
        resumePosRef.current = 0;
        resumeAutoRef.current = true;
        resumeArmedRef.current = true;
        setTimeout(() => {
            audioRef.current?.play();
            setPlayerStatus(true);
            if (nextId) writeResumeLS({ songId: nextId, position: 0, wasPlaying: true });
        }, 0);
    }, [currentIndex, queue, isShuffle, getRandomIndex, flushProgressNow]);

    const seekSong = (e) => {
        if (!audioRef.current || !seekBg.current) return;
        const pct = e.nativeEvent.offsetX / seekBg.current.offsetWidth;
        audioRef.current.currentTime = pct * (audioRef.current.duration || 0);
    };

    /* ---- Volume ---- */
    const setVolumePercent = (pct) => {
        const v = Math.max(0, Math.min(1, pct));
        setVolume(v);
        if (audioRef.current) audioRef.current.volume = v;
    };
    const volumeUp = () =>
        setVolume((v) => {
            const nv = Math.min(1, +(v + 0.1).toFixed(2));
            if (audioRef.current) audioRef.current.volume = nv;
            return nv;
        });
    const volumeDown = () =>
        setVolume((v) => {
            const nv = Math.max(0, +(v - 0.1).toFixed(2));
            if (audioRef.current) audioRef.current.volume = nv;
            return nv;
        });

    const toggleShuffle = () => setIsShuffle((s) => !s);
    const toggleLoop = () => setIsLoop((s) => !s);

    useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, []);
    useEffect(() => { if (audioRef.current) audioRef.current.loop = isLoop; }, [isLoop]);

    /* ---- Time/progress + ended ---- */
    useEffect(() => {
        const el = audioRef.current;
        if (!el) return;

        const onTimeUpdate = () => {
            if (seekBar.current && el.duration) {
                seekBar.current.style.width =
                    Math.floor((el.currentTime / el.duration) * 100) + "%";
                setTime({
                    currentTime: {
                        second: Math.floor(el.currentTime % 60),
                        minute: Math.floor(el.currentTime / 60),
                    },
                    totalTime: {
                        second: Math.floor(el.duration % 60),
                        minute: Math.floor(el.duration / 60),
                    },
                });
            }

            try {
                const uid = getCurrentUserId();
                if (uid && track?.id) {
                    const now = Date.now();
                    if (now - lastSentRef.current >= 3000) {
                        lastSentRef.current = now;
                        const pos = el.currentTime;
                        saveProgressApi({ userId: uid, songId: Number(track.id), position: pos });
                        writeResumeLS({ songId: track.id, position: pos, wasPlaying: true });
                    }
                }
            } catch { }
        };

        const onEnded = () => {
            try {
                const uid = getCurrentUserId();
                if (uid && track?.id) {
                    const nearEnd = Math.max(0, Math.floor(el.duration || 0));
                    saveProgressApi({ userId: uid, songId: Number(track.id), position: nearEnd });
                    writeResumeLS({ songId: track.id, position: nearEnd, wasPlaying: false });
                }
            } catch { }
            if (el.loop) return;
            next();
        };

        el.ontimeupdate = onTimeUpdate;
        el.onended = onEnded;
        return () => {
            el.ontimeupdate = null;
            el.onended = null;
        };
    }, [next, track?.id]);

    /* ---- Save on page hide/close ---- */
    useEffect(() => {
        const handler = () => {
            flushProgressNow();
        };
        window.addEventListener("beforeunload", handler);
        window.addEventListener("pagehide", handler);
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") handler();
        });
        return () => {
            window.removeEventListener("beforeunload", handler);
            window.removeEventListener("pagehide", handler);
        };
    }, [flushProgressNow]);

    const contextValue = {
        // elements/refs
        audioRef, seekBar, seekBg,
        // state
        library, queue, currentIndex, track, playerStatus, time, volume, isShuffle, isLoop, loadingTracks,
        showPlayer,
        // controls
        setPlayerStatus, setTime,
        play, pause, playWithId, previous, next, seekSong,
        toggleShuffle, toggleLoop,
        setVolume, setVolumePercent, volumeUp, volumeDown,
        // new
        playFromLibrary, playAlbumQueue, playGenreQueue, playPlaylistQueue,
    };

    return (
        <PlayerContext.Provider value={contextValue}>
            {props.children}
        </PlayerContext.Provider>
    );
};

export default PlayerContextProvider;
