import React from "react";
import {
    Film, Moon, Drum, Sparkles, Guitar, PartyPopper, Heart, Landmark, Music2
} from "lucide-react";

const MAP = { Film, Moon, Drum, Sparkles, Guitar, PartyPopper, Heart, Landmark };

const GenreIcon = ({ name, className = "w-8 h-8" }) => {
    const Icon = MAP[name] || Music2; // fallback
    return <Icon className={className} />;
};

export default GenreIcon;
