import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import YTOverlayPlayer from "../youtube/YTOverlayPlayer";
import { useState, useEffect } from 'react'

const YTPlayerPage = () => {
    const navigate = useNavigate();
    const { state } = useLocation();
    const [isMini, setIsMini] = useState(false);

    // state se data aayega
    const queue = state?.queue || [];
    const startIndex = state?.startIndex || 0;

    if (!queue.length) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                No video selected
            </div>
        );
    }

    useEffect(() => {
        const onScroll = () => {
            setIsMini(window.scrollY > 350);
        };

        window.addEventListener("scroll", onScroll);
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <YTOverlayPlayer
            open={true}              // page hai, always open
            onClose={() => navigate(-1)} // back to previous page
            queue={queue}
            startIndex={startIndex}
        />
    );
};

export default YTPlayerPage;
