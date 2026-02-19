import React from "react";
import { motion } from "framer-motion";

const easing = [0.2, 0, 0, 1]; // smooth
const duration = 0.28;

export default function RoutePage({ children }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration, ease: easing }}
            className="min-h-full"
        >
            {children}
        </motion.div>
    );
}
