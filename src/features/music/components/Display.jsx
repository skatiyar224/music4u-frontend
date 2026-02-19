import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { albumsData } from "@/assets/assets";

const DisplayLayout = ({ children }) => {
    const displayRef = useRef(null);
    const location = useLocation();

    const match = location.pathname.match(/\/album\/(\d+)/);
    const isAlbum = Boolean(match);
    const albumId = match ? Number(match[1]) : null;
    const bgColor =
        albumId != null && albumsData[albumId]?.bgColor
            ? albumsData[albumId].bgColor
            : "#121212";

    useEffect(() => {
        if (!displayRef.current) return;
        displayRef.current.style.background = isAlbum
            ? `linear-gradient(${bgColor}, #121212)`
            : "#121212";
    }, [isAlbum, bgColor]);

    return (
        <div
            ref={displayRef}
            className="w-full m-0 lg:m-2 px-3 lg:px-6 pt-2 lg:pt-4 rounded bg-[#121212] text-white overflow-auto flex-1 lg:ml-0"
        >
            {children}
        </div>
    );
};

export default DisplayLayout;
