// src/features/music/pages/NowPlayingPage.jsx
import React, {
    useContext,
    useMemo,
    useState,
    useRef,
    useEffect,
} from "react";
import { useNavigate } from "react-router-dom";
import { PlayerContext } from "../player/context/PlayerContext";
import { assets } from "@/assets/assets";

// Fixed palette of nice gradients (Spotify-ish)
const SONG_GRADIENTS = [
    { from: "#b91c1c", via: "#7f1d1d", to: "#020617" }, // deep red
    { from: "#9a3412", via: "#7c2d12", to: "#020617" }, // burnt orange
    { from: "#854d0e", via: "#422006", to: "#020617" }, // dark amber
    { from: "#7f1d1d", via: "#111827", to: "#020617" }, // red → slate
    { from: "#be123c", via: "#4c0519", to: "#020617" }, // rose red
    { from: "#9d174d", via: "#4a001f", to: "#020617" }, // magenta / wine
    { from: "#6b21a8", via: "#3b0764", to: "#020617" }, // purple
    { from: "#4c1d95", via: "#1e1b4b", to: "#020617" }, // violet
    { from: "#312e81", via: "#020617", to: "#000000" }, // deep indigo
    { from: "#1e3a8a", via: "#020617", to: "#000000" }, // royal blue
    { from: "#1d4ed8", via: "#020617", to: "#000000" }, // strong blue
    { from: "#075985", via: "#0b1120", to: "#020617" }, // dark cyan-blue
    { from: "#0f172a", via: "#020617", to: "#000000" }, // navy
    { from: "#1e293b", via: "#020617", to: "#000000" }, // slate
    { from: "#14532d", via: "#022c22", to: "#020617" }, // dark green
    { from: "#166534", via: "#052e16", to: "#020617" }, // forest green
    { from: "#047857", via: "#022c22", to: "#020617" }, // emerald
    { from: "#0f766e", via: "#022c22", to: "#020617" }, // teal/cyan muted
    { from: "#7c2d12", via: "#431407", to: "#020617" }, // rusty brown
    { from: "#78350f", via: "#1f2937", to: "#020617" }, // bronze / coffee
];

// Track ke id/name se stable index nikal ke gradient choose karo
const getGradientForTrack = (track) => {
    if (!track) return SONG_GRADIENTS[0];

    const base =
        Number(track.id) && !Number.isNaN(Number(track.id))
            ? Number(track.id)
            : track.name
                ? track.name.length
                : 0;

    const idx = Math.abs(base) % SONG_GRADIENTS.length;
    return SONG_GRADIENTS[idx];
};

const MAX_UP_NEXT = 50;

const NowPlayingPage = () => {
    const {
        track,
        time,
        playerStatus,
        play,
        pause,
        previous,
        next,
        isShuffle,
        toggleShuffle,
        isLoop,
        toggleLoop,
        audioRef,
        volume,
        setVolumePercent,
        queue,
        currentIndex,
        // extra from context
        seekBar,
        playWithId,
        library,
        playFromLibrary,
    } = useContext(PlayerContext);

    const navigate = useNavigate();

    // ---- Local UI state: drag + toggles ----
    const [isSeeking, setIsSeeking] = useState(false);
    const seekTrackRef = useRef(null);

    const [isDraggingVolume, setIsDraggingVolume] = useState(false);
    const volumeTrackRef = useRef(null);

    const [lyricsActive, setLyricsActive] = useState(false);
    const [queueActive, setQueueActive] = useState(false);

    // ---- DRAGGABLE SEEK ----
    const updateSeekFromClientX = (clientX) => {
        if (!audioRef.current || !seekTrackRef.current) return;
        const rect = seekTrackRef.current.getBoundingClientRect();
        if (!rect.width) return;
        const pct = (clientX - rect.left) / rect.width;
        const clamped = Math.max(0, Math.min(1, pct));
        const dur = audioRef.current.duration || 0;
        if (!dur) return;
        audioRef.current.currentTime = clamped * dur;
    };

    const handleSeekPointerDown = (e) => {
        if (!audioRef.current) return;
        e.preventDefault();
        seekTrackRef.current = e.currentTarget;
        setIsSeeking(true);
        updateSeekFromClientX(e.clientX);
    };

    useEffect(() => {
        if (!isSeeking) return;
        const onMove = (ev) => updateSeekFromClientX(ev.clientX);
        const onUp = () => setIsSeeking(false);

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
        };
    }, [isSeeking]);

    // ---- DRAGGABLE VOLUME ----
    const updateVolumeFromClientX = (clientX) => {
        if (!volumeTrackRef.current) return;
        const rect = volumeTrackRef.current.getBoundingClientRect();
        if (!rect.width) return;
        const pct = (clientX - rect.left) / rect.width;
        const clamped = Math.max(0, Math.min(1, pct));
        setVolumePercent(clamped);
    };

    const handleVolumePointerDown = (e) => {
        e.preventDefault();
        volumeTrackRef.current = e.currentTarget;
        setIsDraggingVolume(true);
        updateVolumeFromClientX(e.clientX);
    };

    useEffect(() => {
        if (!isDraggingVolume) return;
        const onMove = (ev) => updateVolumeFromClientX(ev.clientX);
        const onUp = () => setIsDraggingVolume(false);

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        return () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
        };
    }, [isDraggingVolume]);

    // ---- No track guard ----
    if (!track?.id) {
        return (
            <div className="h-screen bg-black text-white flex flex-col">
                <header className="flex items-center gap-2 px-4 pt-3 pb-2">
                    <button
                        onClick={() => navigate(-1)}
                        className="text-sm text-white/70 hover:text-white"
                    >
                        Back
                    </button>
                </header>
                <div className="flex-1 flex items-center justify-center text-sm text-white/60">
                    No song is playing yet.
                </div>
            </div>
        );
    }

    // ---- Time / progress ----
    const currentSeconds =
        time.currentTime.minute * 60 + time.currentTime.second;
    const totalSecondsRaw =
        (time.totalTime.minute || 0) * 60 + (time.totalTime.second || 0);
    const totalSeconds = totalSecondsRaw || 1;

    const progressPct = Math.min(
        100,
        Math.floor((currentSeconds / Math.max(1, totalSeconds)) * 100)
    );

    const formatTime = (sec) => {
        const s = Math.max(0, Math.floor(sec));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${m}:${String(r).padStart(2, "0")}`;
    };

    const toggleMute = () => {
        if (!audioRef.current) return;
        if (volume === 0) setVolumePercent(0.7);
        else setVolumePercent(0);
    };

    const imgSrc = track.image || undefined;

    // 🎨 Per-song gradient
    const gradient = useMemo(
        () => getGradientForTrack(track),
        [track?.id, track?.name]
    );

    // ---- Up Next: album/queue first, then random from library, max 50, no repeats ----
    const upcoming = useMemo(() => {
        const result = [];
        const usedIds = new Set();

        if (track?.id) usedIds.add(track.id);

        // 1) Queue / album songs in sequence, excluding current
        if (Array.isArray(queue) && queue.length > 1) {
            const total = queue.length;
            for (let step = 1; step < total; step++) {
                const idx = (currentIndex + step) % total;
                const song = queue[idx];
                if (!song || usedIds.has(song.id)) continue;

                result.push({ song, fromQueue: true });
                usedIds.add(song.id);

                if (result.length >= MAX_UP_NEXT) return result;
            }
        }

        // 2) Random songs from the rest of the library
        if (!Array.isArray(library) || library.length === 0) {
            return result;
        }

        const candidates = library.filter(
            (s) => s && !usedIds.has(s.id)
        );

        // Fisher–Yates shuffle
        for (let i = candidates.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
        }

        const remainingSlots = MAX_UP_NEXT - result.length;
        const extra = candidates.slice(0, remainingSlots).map((song) => ({
            song,
            fromQueue: Array.isArray(queue)
                ? queue.some((q) => q.id === song.id)
                : false,
        }));

        return [...result, ...extra];
    }, [queue, currentIndex, library, track?.id]);

    // ---- Up next renderer (clickable, no scroll here) ----
    const renderUpNextList = (compact = false) => (
        <div className={compact ? "space-y-1.5" : "space-y-2.5"}>
            {upcoming.length ? (
                upcoming.map(({ song, fromQueue }) => (
                    <div
                        key={song.id}
                        onClick={() =>
                            fromQueue
                                ? playWithId(song.id)
                                : playFromLibrary(song.id)
                        }
                        className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer"
                        role="button"
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 rounded-md overflow-hidden bg-black/30 shrink-0">
                                {song.image && (
                                    <img
                                        src={song.image}
                                        alt={song.name}
                                        className="w-full h-full object-cover"
                                    />
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-medium truncate">
                                    {song.name}
                                </p>
                                <p className="text-[10px] text-white/60 truncate">
                                    {song.desc || "Track"}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-white/10">
                            <svg
                                viewBox="0 0 24 24"
                                className="w-3.5 h-3.5"
                                fill="currentColor"
                            >
                                <path d="M8 5v14l11-7z" />
                            </svg>
                        </div>
                    </div>
                ))
            ) : (
                <p className="text-[11px] text-white/50">
                    Queue is empty. Play from a playlist or album to see upcoming
                    songs.
                </p>
            )}
        </div>
    );

    return (
        <div className="relative min-h-screen w-full text-white">
            {/* Dynamic per-song background */}
            <div
                className="absolute inset-0 transition-[background] duration-700 ease-out"
                style={{
                    backgroundImage: `
                        radial-gradient(circle at 0% 0%, ${gradient.from} 0, transparent 45%),
                        radial-gradient(circle at 100% 0%, ${gradient.via} 0, transparent 45%),
                        linear-gradient(to bottom, ${gradient.from}, ${gradient.to})
                    `,
                }}
            />

            <div className="relative z-10 min-h-screen flex flex-col">
                {/* TOP header */}
                <header className="shrink-0 px-4 pt-2 pb-1 sm:px-5 sm:pt-3">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => navigate(-1)}
                            className="flex items-center gap-1 text-xs sm:text-sm text-white/85 hover:text-white"
                        >
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/10">
                                <svg
                                    viewBox="0 0 24 24"
                                    className="w-4 h-4"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    fill="none"
                                >
                                    <path d="M6 9l6 6 6-6" />
                                </svg>
                            </span>
                            <span className="hidden sm:inline">Close</span>
                        </button>

                        <div className="text-center leading-tight">
                            <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.22em] text-white/70">
                                Now Playing
                            </p>
                        </div>

                        <button
                            className="flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-white/20"
                            title="More options"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="w-4 h-4"
                                fill="currentColor"
                            >
                                <circle cx="12" cy="5" r="1.5" />
                                <circle cx="12" cy="12" r="1.5" />
                                <circle cx="12" cy="19" r="1.5" />
                            </svg>
                        </button>
                    </div>
                </header>

                {/* MAIN layouts – overflow hidden so sirf Up Next scroll kare */}
                <main className="flex-1 w-full pb-4 lg:pb-0 overflow-hidden">
                    {/* MOBILE (< md) */}
                    <div className="flex h-full flex-col px-4 pb-1.5 sm:px-5 sm:pb-5 mb-10 md:hidden">
                        {/* Top: cover + controls (fixed) */}
                        <div className="flex-none flex flex-col">
                            <div className="flex items-center justify-center mt-4 mb-2">
                                <div className="w-full max-w-xs">
                                    <div className="w-full max-h-[40vh] aspect-square rounded-2xl overflow-hidden shadow-2xl shadow-black/70">
                                        <img
                                            src={imgSrc}
                                            alt={track.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-1 space-y-3">
                                {/* Title row */}
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-base font-semibold truncate">
                                            {track.name}
                                        </p>
                                        <p className="text-[11px] text-white/75 truncate">
                                            {track.desc || "Unknown artist"}
                                        </p>
                                    </div>

                                    <button
                                        className="flex items-center justify-center w-8 h-8 rounded-full border border-white/60 hover:bg-white hover:text-black transition"
                                        title="Add to library"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            className="w-4 h-4"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            fill="none"
                                        >
                                            <path d="M12 5v14" />
                                            <path d="M5 12h14" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Seek (DRAGGABLE) */}
                                <div className="space-y-1">
                                    <div
                                        ref={seekTrackRef}
                                        className="relative h-1.5 rounded-full bg-white/25 cursor-pointer"
                                        onPointerDown={handleSeekPointerDown}
                                    >
                                        <div
                                            className="absolute inset-y-0 left-0 rounded-full bg-white"
                                            style={{ width: `${progressPct}%` }}
                                        />
                                        <div
                                            className="absolute -top-1 w-3 h-3 rounded-full bg-white shadow-md shadow-black/70 transform -translate-x-1/2"
                                            style={{
                                                left: `${progressPct}%`,
                                            }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] text-white/75 tabular-nums">
                                        <span>
                                            {formatTime(currentSeconds)}
                                        </span>
                                        <span>{formatTime(totalSeconds)}</span>
                                    </div>
                                </div>

                                {/* Main controls */}
                                <div className="flex items-center justify-between px-3">
                                    <button
                                        onClick={toggleShuffle}
                                        className="p-2 rounded-full hover:bg-white/10 transition"
                                        title="Shuffle"
                                    >
                                        <img
                                            src={assets.shuffle_icon}
                                            alt="shuffle"
                                            className={`w-5 ${isShuffle
                                                ? "opacity-100"
                                                : "opacity-50"
                                                }`}
                                        />
                                    </button>

                                    <button
                                        onClick={previous}
                                        className="p-2 rounded-full hover:bg-white/10 transition"
                                        title="Previous"
                                    >
                                        <img
                                            src={assets.prev_icon}
                                            alt="previous"
                                            className="w-6"
                                        />
                                    </button>

                                    <button
                                        onClick={playerStatus ? pause : play}
                                        className="p-3.5 rounded-full bg-white/30 text-black hover:bg-white/90 hover:scale-105 transition transform shadow-lg shadow-black/70"
                                        title={playerStatus ? "Pause" : "Play"}
                                    >
                                        <img
                                            src={
                                                playerStatus
                                                    ? assets.pause_icon
                                                    : assets.play_icon
                                            }
                                            alt={
                                                playerStatus
                                                    ? "Pause"
                                                    : "Play"
                                            }
                                            className="w-7"
                                        />
                                    </button>

                                    <button
                                        onClick={next}
                                        className="p-2 rounded-full hover:bg-white/10 transition"
                                        title="Next"
                                    >
                                        <img
                                            src={assets.next_icon}
                                            alt="next"
                                            className="w-6"
                                        />
                                    </button>

                                    <button
                                        onClick={toggleLoop}
                                        className="p-2 rounded-full hover:bg-white/10 transition"
                                        title="Repeat"
                                    >
                                        <img
                                            src={assets.loop_icon}
                                            alt="repeat"
                                            className={`w-5 ${isLoop
                                                ? "opacity-100"
                                                : "opacity-50"
                                                }`}
                                        />
                                    </button>
                                </div>

                                {/* Bottom icon row */}
                                <div className="flex items-center justify-between mt-1 text-[11px] text-white/75">
                                    <button
                                        onClick={() =>
                                            setLyricsActive((v) => !v)
                                        }
                                        className={`flex items-center gap-1 px-2 py-1 rounded-full transition ${lyricsActive
                                            ? "bg-white/20 text-white"
                                            : "text-white/75 hover:bg-white/10"
                                            }`}
                                    >
                                        <img
                                            src={assets.mic_icon}
                                            alt="lyrics"
                                            className={`w-4 ${lyricsActive
                                                ? "opacity-100"
                                                : "opacity-70"
                                                }`}
                                        />
                                        <span>Lyrics</span>
                                    </button>

                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={toggleMute}
                                            className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 hover:bg-white/15"
                                            title={
                                                volume === 0
                                                    ? "Unmute"
                                                    : "Mute"
                                            }
                                        >
                                            <img
                                                src={assets.volume_icon}
                                                alt="volume"
                                                className="w-4"
                                            />
                                        </button>

                                        <button
                                            className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 hover:bg-white/15"
                                            title="Share"
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                className="w-4 h-4"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                fill="none"
                                            >
                                                <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
                                                <path d="M12 16V4" />
                                                <path d="M8 8l4-4 4 4" />
                                            </svg>
                                        </button>

                                        <button
                                            onClick={() =>
                                                setQueueActive((v) => !v)
                                            }
                                            className={`flex items-center justify-center w-8 h-8 rounded-full transition ${queueActive
                                                ? "bg-white/20"
                                                : "bg-white/5 hover:bg-white/15"
                                                }`}
                                            title="Queue"
                                        >
                                            <img
                                                src={assets.queue_icon}
                                                alt="queue"
                                                className={`w-4 ${queueActive
                                                    ? "opacity-100"
                                                    : "opacity-70"
                                                    }`}
                                            />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bottom: UP NEXT scrollable */}
                        <div className="mt-3 flex-1 min-h-0">
                            <div className="flex items-center justify-between mb-1">
                                <p className="text-[11px] font-semibold text-white/85 uppercase tracking-wide">
                                    Up next
                                </p>
                                <span className="text-[10px] text-white/60">
                                    {upcoming.length
                                        ? `${upcoming.length} song${upcoming.length > 1 ? "s" : ""
                                        }`
                                        : "No more songs"}
                                </span>
                            </div>
                            <div className="max-h-[46vh] overflow-y-auto pr-1 -mr-1">
                                {renderUpNextList(true)}
                            </div>
                        </div>
                    </div>

                    {/* TABLET (md to < lg) */}
                    <div className="hidden md:flex lg:hidden h-full px-6 pb-6 gap-6">
                        {/* Left cover fixed */}
                        <div className="flex-none flex items-center justify-center">
                            <div className="w-full max-w-md">
                                <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl shadow-black/80 border border-white/10">
                                    <img
                                        src={imgSrc}
                                        alt={track.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right side: controls (fixed top) + scrollable Up Next */}
                        <div className="flex-1 flex flex-col min-h-0">
                            {/* Top: info + controls */}
                            <div className="flex-none flex flex-col gap-5 justify-center">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-2xl font-semibold truncate">
                                            {track.name}
                                        </p>
                                        <p className="text-sm text-white/75 truncate">
                                            {track.desc || "Unknown artist"}
                                        </p>
                                    </div>
                                    <button
                                        className="flex items-center justify-center w-9 h-9 rounded-full border border-white/70 hover:bg-white hover:text-black transition"
                                        title="Add to library"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            className="w-4 h-4"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            fill="none"
                                        >
                                            <path d="M12 5v14" />
                                            <path d="M5 12h14" />
                                        </svg>
                                    </button>
                                </div>

                                {/* Seek */}
                                <div className="space-y-1">
                                    <div
                                        ref={seekTrackRef}
                                        className="relative h-1.5 rounded-full bg-white/25 cursor-pointer group"
                                        onPointerDown={handleSeekPointerDown}
                                    >
                                        <div
                                            className="absolute inset-y-0 left-0 rounded-full bg-white group-hover:bg-white"
                                            style={{ width: `${progressPct}%` }}
                                        />
                                        <div
                                            className="absolute -top-1 w-3 h-3 rounded-full bg-white shadow-md shadow-black/70 transform -translate-x-1/2"
                                            style={{
                                                left: `${progressPct}%`,
                                            }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[11px] text-white/75 tabular-nums">
                                        <span>
                                            {formatTime(currentSeconds)}
                                        </span>
                                        <span>{formatTime(totalSeconds)}</span>
                                    </div>
                                </div>

                                {/* Controls */}
                                <div className="flex items-center justify-between max-w-md">
                                    <button
                                        onClick={toggleShuffle}
                                        className="p-2.5 rounded-full hover:bg-white/10 transition"
                                        title="Shuffle"
                                    >
                                        <img
                                            src={assets.shuffle_icon}
                                            alt="shuffle"
                                            className={`w-5 ${isShuffle
                                                ? "opacity-100"
                                                : "opacity-50"
                                                }`}
                                        />
                                    </button>

                                    <button
                                        onClick={previous}
                                        className="p-3 rounded-full hover:bg-white/10 transition"
                                        title="Previous"
                                    >
                                        <img
                                            src={assets.prev_icon}
                                            alt="previous"
                                            className="w-7"
                                        />
                                    </button>

                                    <button
                                        onClick={playerStatus ? pause : play}
                                        className="p-4 rounded-full bg-white/30 text-black hover:bg-white/90 hover:scale-105 transition transform shadow-lg shadow-black/70"
                                        title={playerStatus ? "Pause" : "Play"}
                                    >
                                        <img
                                            src={
                                                playerStatus
                                                    ? assets.pause_icon
                                                    : assets.play_icon
                                            }
                                            alt={
                                                playerStatus
                                                    ? "Pause"
                                                    : "Play"
                                            }
                                            className="w-8"
                                        />
                                    </button>

                                    <button
                                        onClick={next}
                                        className="p-3 rounded-full hover:bg-white/10 transition"
                                        title="Next"
                                    >
                                        <img
                                            src={assets.next_icon}
                                            alt="next"
                                            className="w-7"
                                        />
                                    </button>

                                    <button
                                        onClick={toggleLoop}
                                        className="p-2.5 rounded-full hover:bg-white/10 transition"
                                        title="Repeat"
                                    >
                                        <img
                                            src={assets.loop_icon}
                                            alt="repeat"
                                            className={`w-5 ${isLoop
                                                ? "opacity-100"
                                                : "opacity-50"
                                                }`}
                                        />
                                    </button>
                                </div>

                                {/* Volume + actions */}
                                <div className="flex items-center justify-between text-[12px] text-white/75 mt-1">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() =>
                                                setLyricsActive((v) => !v)
                                            }
                                            className={`flex items-center gap-1 transition ${lyricsActive
                                                ? "text-white"
                                                : "text-white/75 hover:text-white"
                                                }`}
                                        >
                                            <img
                                                src={assets.mic_icon}
                                                alt="lyrics"
                                                className={`w-4 ${lyricsActive
                                                    ? "opacity-100"
                                                    : "opacity-70"
                                                    }`}
                                            />
                                            <span>Lyrics</span>
                                        </button>
                                        <button
                                            onClick={() =>
                                                setQueueActive((v) => !v)
                                            }
                                            className={`flex items-center gap-1 transition ${queueActive
                                                ? "text-white"
                                                : "text-white/75 hover:text-white"
                                                }`}
                                        >
                                            <img
                                                src={assets.queue_icon}
                                                alt="queue"
                                                className={`w-4 ${queueActive
                                                    ? "opacity-100"
                                                    : "opacity-70"
                                                    }`}
                                            />
                                            <span>Queue</span>
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-3 min-w-[180px]">
                                        <button
                                            onClick={toggleMute}
                                            className="hover:text-white"
                                            title={
                                                volume === 0
                                                    ? "Unmute"
                                                    : "Mute"
                                            }
                                        >
                                            <img
                                                src={assets.volume_icon}
                                                alt="volume"
                                                className="w-4"
                                            />
                                        </button>
                                        <div
                                            ref={volumeTrackRef}
                                            className="relative flex-1 h-1.5 bg-white/25 rounded-full cursor-pointer"
                                            onPointerDown={
                                                handleVolumePointerDown
                                            }
                                        >
                                            <div
                                                className="absolute inset-y-0 left-0 rounded-full bg-white"
                                                style={{
                                                    width: `${Math.round(
                                                        volume * 100
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="w-10 text-right text-[11px] tabular-nums">
                                            {Math.round(volume * 100)}%
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom: Up next scrollable */}
                            <div className="mt-4 flex-1 min-h-0">
                                <div className="flex items-center justify-between mb-1.5">
                                    <p className="text-[11px] font-semibold text-white/85 uppercase tracking-wide">
                                        Up next
                                    </p>
                                    <span className="text-[10px] text-white/60">
                                        {upcoming.length
                                            ? `${upcoming.length} song${upcoming.length > 1
                                                ? "s"
                                                : ""
                                            }`
                                            : "No more songs"}
                                    </span>
                                </div>
                                <div className="max-h-[47vh] overflow-y-auto pr-1 -mr-1">
                                    {renderUpNextList(true)}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DESKTOP / LARGE (lg+) */}
                    <div className="hidden lg:block h-full">
                        <div className="max-w-6xl xl:max-w-7xl mx-auto px-10 xl:px-16 pt-6 pb-6 h-full flex flex-col gap-6">
                            {/* Row 1: Left = cover, Right = title + seek + controls + volume */}
                            <div className="flex gap-10 items-start flex-none">
                                {/* Cover art */}
                                <div className="w-[280px] xl:w-[320px] shrink-0 flex justify-center">
                                    <div className="relative w-full">
                                        {/* subtle glow around card */}
                                        <div className="absolute -inset-2 rounded-[32px] bg-gradient-to-b from-white/25 via-white/5 to-transparent opacity-50 blur-xl pointer-events-none" />
                                        <div className="relative aspect-square rounded-[28px] overflow-hidden bg-white/5 border border-white/10 shadow-[0_26px_60px_rgba(0,0,0,0.85)]">
                                            <img
                                                src={imgSrc}
                                                alt={track.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        {/* Now playing pill */}
                                        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/70 border border-white/15 text-[11px] flex items-center gap-1">
                                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                            <span className="uppercase tracking-[0.18em] text-white/80">
                                                Now playing
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right content */}
                                <div className="flex-1 flex flex-col gap-6 min-w-0">
                                    {/* Title + add-to-library */}
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <p className="text-2xl xl:text-3xl font-semibold truncate">
                                                {track.name}
                                            </p>
                                            <p className="mt-1 text-sm text-white/75 truncate">
                                                {track.desc || "Unknown artist"}
                                            </p>
                                        </div>
                                        <button
                                            className="
                            mt-1 flex items-center justify-center
                            w-9 h-9 rounded-full
                            border border-white/70
                            bg-white/5
                            hover:bg-white hover:text-black
                            transition-colors
                            shadow-sm shadow-black/70
                        "
                                            title="Add to library"
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                className="w-4 h-4"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                fill="none"
                                            >
                                                <path d="M12 5v14" />
                                                <path d="M5 12h14" />
                                            </svg>
                                        </button>
                                    </div>

                                    {/* Seek section – mobile style bar + circle */}
                                    <div className="rounded-2xl px-4 py-3 ">
                                        <div
                                            ref={seekTrackRef}
                                            className="relative h-1.5 rounded-full bg-white/18 cursor-pointer"
                                            onPointerDown={handleSeekPointerDown}
                                        >
                                            <div
                                                ref={seekBar}
                                                className="absolute inset-y-0 left-0 rounded-full bg-white"
                                                style={{
                                                    width: `${progressPct}%`,
                                                }}
                                            />
                                            {/* SAME circle style as mobile */}
                                            <div
                                                className="
                                absolute -top-1
                                w-3 h-3
                                rounded-full bg-white
                                shadow-md shadow-black/80
                                transform -translate-x-1/2
                            "
                                                style={{
                                                    left: `${progressPct}%`,
                                                }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-[11px] text-white/75 tabular-nums mt-1.5">
                                            <span>{formatTime(currentSeconds)}</span>
                                            <span>{formatTime(totalSeconds)}</span>
                                        </div>
                                    </div>

                                    {/* Controls row – centered pill style, responsive icon sizes */}
                                    <div className="flex items-center justify-center">
                                        <div
                                            className="
                            flex items-center justify-center gap-5
                            px-5 py-2.5
                            rounded-full bg-white/5
                            border border-white/10
                            shadow-[0_12px_32px_rgba(0,0,0,0.7)]
                            max-w-md w-full
                        "
                                        >
                                            {/* Shuffle */}
                                            <button
                                                onClick={toggleShuffle}
                                                className="group p-2 rounded-full hover:bg-white/10 transition"
                                                title="Shuffle"
                                            >
                                                <img
                                                    src={assets.shuffle_icon}
                                                    alt="shuffle"
                                                    className={`transition-opacity w-5 xl:w-6 ${isShuffle
                                                            ? "opacity-100"
                                                            : "opacity-50 group-hover:opacity-80"
                                                        }`}
                                                />
                                            </button>

                                            {/* Previous */}
                                            <button
                                                onClick={previous}
                                                className="group p-2.5 rounded-full hover:bg-white/10 transition"
                                                title="Previous"
                                            >
                                                <img
                                                    src={assets.prev_icon}
                                                    alt="previous"
                                                    className="w-6 xl:w-7"
                                                />
                                            </button>

                                            {/* Play / Pause */}
                                            <button
                                                onClick={playerStatus ? pause : play}
                                                className="
                                p-3.5 rounded-full
                                bg-white/30 text-black
                                hover:bg-white/20
                                hover:scale-105 active:scale-95
                                transition-transform transition-colors
                                shadow-[0_18px_40px_rgba(0,0,0,0.9)]
                                flex items-center justify-center
                            "
                                                title={playerStatus ? "Pause" : "Play"}
                                            >
                                                <img
                                                    src={
                                                        playerStatus
                                                            ? assets.pause_icon
                                                            : assets.play_icon
                                                    }
                                                    alt={playerStatus ? "Pause" : "Play"}
                                                    className="w-7 xl:w-8"
                                                />
                                            </button>

                                            {/* Next */}
                                            <button
                                                onClick={next}
                                                className="group p-2.5 rounded-full hover:bg-white/10 transition"
                                                title="Next"
                                            >
                                                <img
                                                    src={assets.next_icon}
                                                    alt="next"
                                                    className="w-6 xl:w-7"
                                                />
                                            </button>

                                            {/* Loop */}
                                            <button
                                                onClick={toggleLoop}
                                                className="group p-2 rounded-full hover:bg-white/10 transition"
                                                title="Repeat"
                                            >
                                                <img
                                                    src={assets.loop_icon}
                                                    alt="repeat"
                                                    className={`transition-opacity w-5 xl:w-6 ${isLoop
                                                            ? "opacity-100"
                                                            : "opacity-50 group-hover:opacity-80"
                                                        }`}
                                                />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Volume + actions */}
                                    <div className="flex items-center justify-between gap-6 pt-3 border-t border-white/10 text-[12px] text-white/75">
                                        {/* Lyrics + Queue */}
                                        <div className="flex items-center gap-4">
                                            <button
                                                onClick={() => setLyricsActive((v) => !v)}
                                                className={`flex items-center gap-1.5 transition ${lyricsActive
                                                        ? "text-white"
                                                        : "text-white/75 hover:text-white"
                                                    }`}
                                            >
                                                <img
                                                    src={assets.mic_icon}
                                                    alt="lyrics"
                                                    className={`w-4 ${lyricsActive
                                                            ? "opacity-100"
                                                            : "opacity-70"
                                                        }`}
                                                />
                                                <span>Lyrics</span>
                                            </button>
                                            <button
                                                onClick={() => setQueueActive((v) => !v)}
                                                className={`flex items-center gap-1.5 transition ${queueActive
                                                        ? "text-white"
                                                        : "text-white/75 hover:text-white"
                                                    }`}
                                            >
                                                <img
                                                    src={assets.queue_icon}
                                                    alt="queue"
                                                    className={`w-4 ${queueActive
                                                            ? "opacity-100"
                                                            : "opacity-70"
                                                        }`}
                                                />
                                                <span>Queue</span>
                                            </button>
                                        </div>

                                        {/* Volume control */}
                                        <div className="flex items-center gap-3 min-w-[240px]">
                                            <button
                                                onClick={toggleMute}
                                                className="hover:text-white"
                                                title={volume === 0 ? "Unmute" : "Mute"}
                                            >
                                                <img
                                                    src={assets.volume_icon}
                                                    alt="volume"
                                                    className="w-4"
                                                />
                                            </button>
                                            <div
                                                ref={volumeTrackRef}
                                                className="relative flex-1 h-1.5 bg-white/20 rounded-full cursor-pointer overflow-hidden"
                                                onPointerDown={handleVolumePointerDown}
                                            >
                                                <div
                                                    className="absolute inset-y-0 left-0 rounded-full bg-white"
                                                    style={{
                                                        width: `${Math.round(volume * 100)}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="w-10 text-right text-[11px] tabular-nums">
                                                {Math.round(volume * 100)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Row 2: Up next scrollable */}
                            <aside className="w-full mt-2 pt-4 border-t border-white/10 flex-1 min-h-0">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs tracking-[0.22em] uppercase text-white/60 font-semibold">
                                        Up next
                                    </p>
                                    <span className="text-[11px] text-white/50 px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                                        {upcoming.length
                                            ? `${upcoming.length} track${upcoming.length > 1 ? "s" : ""
                                            }`
                                            : "No more songs"}
                                    </span>
                                </div>
                                <div className="max-h-[47vh] overflow-y-auto pr-1 -mr-1">
                                    {renderUpNextList(false)}
                                </div>
                            </aside>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default NowPlayingPage;
