import React from "react";

export default function MusicBackdrop() {
    return (
        <div className="fixed inset-0 z-30 overflow-hidden pointer-events-none">
            {/* Notes container */}
            <div className="absolute inset-0">
                {Array.from({ length: 18 }).map((_, i) => (
                    <span
                        key={i}
                        className="absolute text-white/10 text-2xl animate-float"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDuration: `${18 + Math.random() * 15}s`,
                            animationDelay: `${Math.random() * 10}s`,
                            top: `${100 + Math.random() * 40}%`,
                        }}
                    >
                        {["♪", "♫", "♩", "♬"][i % 4]}
                    </span>
                ))}
            </div>
        </div>
    );
}
