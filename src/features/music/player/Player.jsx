// src/features/music/player/Player.jsx
import React, { useContext, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { assets } from "@/assets/assets";
import { PlayerContext } from "./context/PlayerContext";

const Player = () => {
    const {
        showPlayer,
        track,
        seekBar,
        seekBg,
        playerStatus,
        play,
        pause,
        time,
        previous,
        next,
        seekSong,
        isShuffle,
        toggleShuffle,
        isLoop,
        toggleLoop,
        volume,
        setVolumePercent,
        volumeUp,
        volumeDown,
        audioRef, // ✅ draggable seek ke liye
    } = useContext(PlayerContext);

    const navigate = useNavigate();
    const location = useLocation();

    const volBg = useRef(null);
    const mobileSeekBgRef = useRef(null); // ✅ mobile seek bg
    const [dragPct, setDragPct] = useState(null);

    const isNowPlaying = location.pathname === "/now-playing";
    const shouldShow = showPlayer && !isNowPlaying;

    if (!shouldShow) return null;

    const onVolumeClick = (e) => {
        if (!volBg.current) return;
        const pct = e.nativeEvent.offsetX / volBg.current.offsetWidth;
        setVolumePercent(pct);
    };

    const openNowPlaying = () => {
        if (!track?.id) return;
        navigate("/now-playing");
    };

    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch { }
    };

    const imgSrc = track?.image || undefined;

    // ✅ progress percentage (mobile + desktop common)
    const totalSeconds =
        (time?.totalTime?.minute || 0) * 60 +
        (time?.totalTime?.second || 0);
    const currentSeconds =
        (time?.currentTime?.minute || 0) * 60 +
        (time?.currentTime?.second || 0);

    const basePct =
        totalSeconds > 0 ? (currentSeconds / totalSeconds) * 100 : 0;
    const progressPct = dragPct ?? basePct;

    // ✅ draggable seek bar (MOBILE ONLY)
    const handleSeekPointerDown = (e) => {
        if (!mobileSeekBgRef.current || !audioRef?.current) return;

        e.preventDefault();
        const slider = mobileSeekBgRef.current;
        const audio = audioRef.current;
        const rect = slider.getBoundingClientRect();

        const updateFromClientX = (clientX) => {
            if (!rect.width) return;
            let pct = ((clientX - rect.left) / rect.width) * 100;
            pct = Math.max(0, Math.min(100, pct));
            setDragPct(pct);

            if (audio.duration && !Number.isNaN(audio.duration)) {
                audio.currentTime = (pct / 100) * audio.duration;
            }
        };

        updateFromClientX(e.clientX);

        slider.setPointerCapture?.(e.pointerId);

        const handleMove = (moveEv) => {
            updateFromClientX(moveEv.clientX);
        };

        const handleUp = () => {
            slider.releasePointerCapture?.(e.pointerId);
            window.removeEventListener("pointermove", handleMove);
            window.removeEventListener("pointerup", handleUp);
            setDragPct(null); // back to normal time-based progress
        };

        window.addEventListener("pointermove", handleMove);
        window.addEventListener("pointerup", handleUp);
    };

    return (
        <div
            className="
                fixed left-0 right-0 z-40
                bottom-14 lg:bottom-0
                bg-black/95
                sm:bg-gradient-to-t sm:from-black/95 sm:via-black/90 sm:to-black/95
                supports-backdrop-filter:bg-black/80 backdrop-blur
                text-white border-t border-white/10
            "
        >
            {/* ✅ MOBILE SEEK BAR – EXACTLY SAME, < sm only */}
            <div className="sm:hidden px-3 pt-1 pb-1 flex items-center gap-2">
                <span className="text-[10px] tabular-nums w-8 text-right">
                    {time.currentTime.minute}:
                    {String(time.currentTime.second).padStart(2, "0")}
                </span>

                <div
                    ref={mobileSeekBgRef}
                    className="relative flex-1 h-1 rounded-full bg-white/25 cursor-pointer"
                    onPointerDown={handleSeekPointerDown}
                >
                    <div
                        className="absolute inset-y-0 left-0 rounded-full bg-white"
                        style={{ width: `${progressPct}%` }}
                    />
                    <div
                        className="absolute -top-1 w-3 h-3 rounded-full bg-white shadow-md shadow-black/70 transform -translate-x-1/2"
                        style={{ left: `${progressPct}%` }}
                    />
                </div>

                <span className="text-[10px] tabular-nums w-8">
                    {time.totalTime.minute}:
                    {String(time.totalTime.second).padStart(2, "0")}
                </span>
            </div>

            {/* MAIN ROWS */}
            <div
                className="
                    grid grid-cols-2 sm:grid-cols-3
                    items-center
                    gap-2 px-2 py-2
                    sm:gap-4 md:gap-6
                    sm:px-4 md:px-6
                    sm:py-3
                "
            >
                {/* LEFT: Track info */}
                <div
                    className="order-1 flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer"
                    onClick={openNowPlaying}
                >
                    <img
                        className="
                            w-11 h-11 md:w-12 md:h-12
                            rounded object-cover shrink-0
                            sm:rounded-md
                            sm:shadow-sm sm:shadow-black/60
                        "
                        src={imgSrc}
                        alt={track?.name || "Artwork"}
                    />
                    <div className="min-w-0 leading-tight">
                        <p className="text-[12px] md:text-sm font-medium truncate">
                            {track.name}
                        </p>
                        <p className="text-[10px] md:text-[11px] text-white/60 truncate">
                            {track.desc}
                        </p>
                        <p className="hidden md:block text-[10px] text-white/40 mt-0.5">
                            Click to open Now Playing
                        </p>
                    </div>
                </div>

                {/* CONTROLS – MOBILE STRUCTURE SAME, sirf sm+ polish */}
                <div
                    className="
                        order-2 flex items-center justify-end gap-3 min-w-0
                        sm:justify-center sm:flex-col sm:items-center
                        sm:gap-2 md:gap-3
                    "
                >
                    {/* ICON ROW */}
                    <div
                        className="
        flex items-center justify-end sm:justify-center
        gap-3
        sm:bg-white/5 sm:px-3 md:px-4
        sm:py-1.5 md:py-2
        sm:rounded-full
        sm:shadow-sm sm:shadow-black/40
    "
                    >
                        {/* 🔁 SHUFFLE – MOBILE PAR BHI VISIBLE */}
                        <img
                            onClick={toggleShuffle}
                            className={`
            cursor-pointer
            w-4 sm:w-5 md:w-6 lg:w-7
            ${isShuffle ? "opacity-100" : "opacity-60 hover:opacity-100"}
        `}
                            src={assets.shuffle_icon}
                            alt="shuffle"
                            title={isShuffle ? "Shuffle: ON" : "Shuffle: OFF"}
                        />

                        {/* ⏮ PREVIOUS */}
                        <img
                            onClick={previous}
                            className="
            cursor-pointer
            w-5 sm:w-6 md:w-7 lg:w-8
        "
                            src={assets.prev_icon}
                            alt="prev"
                        />

                        {/* ⏯ PLAY / PAUSE – same icons, sm+ pe sirf thoda rounded bg */}
                        {playerStatus ? (
                            <img
                                onClick={pause}
                                className="
                cursor-pointer
                w-6 sm:w-7 md:w-8 lg:w-9
                sm:h-7 md:h-8 lg:h-9
                sm:p-1
                sm:bg-white/30 sm:text-black sm:rounded-full
                sm:shadow-md sm:shadow-black/70
                sm:hover:scale-105 sm:active:scale-95
                sm:transition-transform
            "
                                src={assets.pause_icon}
                                alt="pause"
                            />
                        ) : (
                            <img
                                onClick={play}
                                className="
                cursor-pointer
                w-6 sm:w-7 md:w-8 lg:w-9
                sm:h-7 md:h-8 lg:h-9
                sm:p-1
                sm:bg-white/30 sm:text-black sm:rounded-full
                sm:shadow-md sm:shadow-black/70
                sm:hover:scale-105 sm:active:scale-95
                sm:transition-transform
            "
                                src={assets.play_icon}
                                alt="play"
                            />
                        )}

                        {/* ⏭ NEXT */}
                        <img
                            onClick={next}
                            className="
            cursor-pointer
            w-5 sm:w-6 md:w-7 lg:w-8
        "
                            src={assets.next_icon}
                            alt="next"
                        />

                        {/* 🔂 LOOP – MOBILE PAR BHI VISIBLE */}
                        <img
                            onClick={toggleLoop}
                            className={`
            cursor-pointer
            w-4 sm:w-5 md:w-6 lg:w-7
            ${isLoop ? "opacity-100" : "opacity-60 hover:opacity-100"}
        `}
                            src={assets.loop_icon}
                            alt="loop"
                            title={isLoop ? "Loop: ON" : "Loop: OFF"}
                        />
                    </div>

                    {/* DESKTOP/TABLET SEEK BAR – same logic, sirf sm+ styling */}
                    <div className="hidden sm:flex items-center gap-2 md:gap-3 w-full max-w-[480px] sm:mt-1">
                        {/* current time */}
                        <span className="text-[10px] md:text-[11px] tabular-nums w-8 text-right">
                            {time.currentTime.minute}:
                            {String(time.currentTime.second).padStart(2, "0")}
                        </span>

                        {/* DESKTOP / TABLET SEEK BAR – SAME AS MOBILE UI */}
                        <div
                            ref={seekBg}
                            onClick={seekSong}
                            className="
            relative flex-1 h-1
            rounded-full bg-white/25
            cursor-pointer
        "
                            aria-label="Seek"
                            title="Seek"
                        >
                            {/* filled track – same as mobile but using progressPct */}
                            <div
                                ref={seekBar}
                                className="absolute inset-y-0 left-0 rounded-full bg-white"
                                style={{ width: `${progressPct}%` }}
                            />

                            {/* circle knob – EXACT same as mobile */}
                            <div
                                className="
                absolute -top-1
                w-3 h-3
                rounded-full bg-white
                shadow-md shadow-black/70
                transform -translate-x-1/2
            "
                                style={{ left: `${progressPct}%` }}
                            />
                        </div>

                        {/* total time */}
                        <span className="text-[10px] md:text-[11px] tabular-nums w-8">
                            {time.totalTime.minute}:
                            {String(time.totalTime.second).padStart(2, "0")}
                        </span>
                    </div>
                </div>

                {/* RIGHT utilities – sirf sm+ screens */}
                <div
                    className="
                        order-3 hidden sm:flex items-center justify-end
                        gap-1 md:gap-2 lg:gap-3
                        min-w-0
                    "
                >
                    {/* mic + queue */}
                    <div className="hidden lg:flex items-center gap-2 pr-2 border-r border-white/10">
                        <img
                            className="w-4"
                            src={assets.mic_icon}
                            alt="mic"
                        />
                        <img
                            className="w-4"
                            src={assets.queue_icon}
                            alt="queue"
                        />
                    </div>

                    {/* volume */}
                    <div className="hidden md:flex items-center gap-2 pl-2">
                        <img
                            className="w-4"
                            src={assets.volume_icon}
                            alt="volume"
                        />
                        <button
                            onClick={volumeDown}
                            className="
                                inline-flex items-center justify-center
                                px-1.5 py-0.5 text-[10px]
                                rounded-full bg-white/10 hover:bg-white/15
                            "
                            title="Volume down"
                            aria-label="Volume down"
                        >
                            –
                        </button>
                        <div
                            ref={volBg}
                            onClick={onVolumeClick}
                            className="
                                w-20 lg:w-24 h-0.5 rounded-full
                                bg-white/25 cursor-pointer relative
                            "
                            title={`Volume: ${Math.round(volume * 100)}%`}
                            aria-label="Volume"
                        >
                            <div
                                className="absolute left-0 top-0 h-0.5 rounded-full bg-white"
                                style={{ width: `${Math.round(volume * 100)}%` }}
                            />
                        </div>
                        <button
                            onClick={volumeUp}
                            className="
                                inline-flex items-center justify-center
                                px-1.5 py-0.5 text-[10px]
                                rounded-full bg-white/10 hover:bg-white/15
                            "
                            title="Volume up"
                            aria-label="Volume up"
                        >
                            +
                        </button>
                    </div>

                    {/* mini-player + fullscreen */}
                    <div className="hidden md:flex items-center gap-2 pl-2">
                        <img
                            className="w-4 cursor-pointer"
                            src={assets.mini_player_icon}
                            alt="mini-player"
                        />
                        <img
                            onClick={toggleFullscreen}
                            className="w-4 cursor-pointer"
                            src={assets.zoom_icon}
                            alt="fullscreen"
                            title="Toggle Fullscreen"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Player;
