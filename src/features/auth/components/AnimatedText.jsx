import { useEffect, useState } from "react";

const AnimatedText = ({
    texts = [],
    speed = 90,
    pause = 1600,
}) => {
    const [textIndex, setTextIndex] = useState(0);
    const [charIndex, setCharIndex] = useState(0);
    const [display, setDisplay] = useState("");
    const [deleting, setDeleting] = useState(false);

    const current = texts[textIndex] || "";

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (!deleting) {
                // typing
                setDisplay(current.slice(0, charIndex + 1));
                setCharIndex((v) => v + 1);

                if (charIndex + 1 === current.length) {
                    setTimeout(() => setDeleting(true), pause);
                }
            } else {
                // deleting
                setDisplay(current.slice(0, charIndex - 1));
                setCharIndex((v) => v - 1);

                if (charIndex === 0) {
                    setDeleting(false);
                    setTextIndex((i) => (i + 1) % texts.length);
                }
            }
        }, deleting ? speed / 2 : speed);

        return () => clearTimeout(timeout);
    }, [charIndex, deleting, current, speed, pause, texts.length]);

    return (
        <span className="inline-flex items-center">
            {display}
            <span className="ml-[2px] inline-block h-3 w-[1px] bg-white/40 animate-pulse" />
        </span>
    );
};

export default AnimatedText;
