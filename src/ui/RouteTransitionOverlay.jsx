import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import SpotifyLoader from "@/ui/SpotifyLoader";

const DURATION_MS = 380; // match RoutePage transition (~0.28–0.40s best)

export default function RouteTransitionOverlay() {
    const { pathname } = useLocation();
    const mounted = useRef(false);
    const [show, setShow] = useState(false);
    const hideTimer = useRef(null);

    useEffect(() => {
        // skip first render (no overlay on initial load)
        if (!mounted.current) { mounted.current = true; return; }

        // show overlay immediately on route change
        setShow(true);

        // hide after animation duration
        clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => setShow(false), DURATION_MS);

        return () => clearTimeout(hideTimer.current);
    }, [pathname]);

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    key="route-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                    className="fixed inset-0 z-999 bg-black"
                    aria-hidden="true"
                >
                    <div className="absolute inset-0 grid place-items-center">
                        {/* Spinner */}
                        <div className="flex items-center gap-3">
                            <SpotifyLoader size={28} barWidth={4} gap={6} />
                            <div className="text-white/70 text-sm">Loading…</div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
