import React from "react";
import { motion } from "framer-motion";

/** Spotify-like equalizer bars */
const bars = [0, 1, 2, 3];

export default function SpotifyLoader({
    size = 28,        // bar height
    barWidth = 4,     // bar width
    gap = 6,          // space between bars
    color = "#1DB954" // Spotify green
}) {
    return (
        <div role="status" aria-label="Loading" className="flex items-end" style={{ gap }}>
            {bars.map((_, i) => (
                <motion.span
                    key={i}
                    initial={{ scaleY: 0.35, opacity: 0.85 }}
                    animate={{ scaleY: [0.35, 1, 0.5, 0.9, 0.35] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut", delay: i * 0.12 }}
                    style={{
                        width: barWidth,
                        height: size,
                        background: color,
                        borderRadius: barWidth,
                        transformOrigin: "bottom center",
                        boxShadow: `0 0 18px ${color}40`
                    }}
                />
            ))}
        </div>
    );
}
