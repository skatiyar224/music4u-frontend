import React from "react";
import { motion } from "framer-motion";

export default function SimpleLoader({ size = 14 }) {
    return (
        <motion.div
            className="rounded-full bg-white"
            style={{ width: size, height: size }}
            animate={{
                scale: [1, 1.6, 1],
                opacity: [0.4, 1, 0.4],
            }}
            transition={{
                duration: 0.8,
                repeat: Infinity,
                ease: "easeInOut",
            }}
        />
    );
}
