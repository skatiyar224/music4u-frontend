// src/features/music/playlists/context/PlaylistContext.jsx
import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    useCallback,
} from "react";
import {
    listUserPlaylists,
    createUserPlaylist,
    deleteUserPlaylist,
    addSongToUserPlaylist,
    removeSongFromUserPlaylist,
    getUserPlaylist,
    addYoutubeToPlaylist as apiAddYoutubeToPlaylist,
    removeYoutubeFromPlaylist as apiRemoveYoutubeFromPlaylist,
} from "@/features/music/lib/api";
import { onAuthChanged, getCurrentUserId } from "@/features/music/lib/session";

const PlaylistContext = createContext(null);
export const usePlaylist = () => useContext(PlaylistContext);

export const PlaylistProvider = ({ children }) => {
    // ✅ USER STATE (IMPORTANT)
    const [userId, setUserId] = useState(() => getCurrentUserId() || null);

    const [playlists, setPlaylists] = useState([]);
    const [loading, setLoading] = useState(false);

    /* -------------------------------------------------- */
    /*               USER CHANGE DETECTOR                 */
    /* -------------------------------------------------- */

    useEffect(() => {
        const syncUser = () => {
            const uid = getCurrentUserId() || null;

            setUserId((prev) => {
                if (prev === uid) return prev;

                // 🔥 REAL USER CHANGE
                setPlaylists([]); // clear old playlists instantly
                return uid;
            });
        };

        syncUser(); // initial sync

        const off = onAuthChanged(syncUser);
        window.addEventListener("storage", syncUser); // multi-tab safety

        return () => {
            off();
            window.removeEventListener("storage", syncUser);
        };
    }, []);

    /* -------------------------------------------------- */
    /*                    FETCH LOGIC                    */
    /* -------------------------------------------------- */

    const refresh = useCallback(async () => {
        if (!userId) {
            setPlaylists([]);
            return;
        }

        setLoading(true);
        try {
            const rows = await listUserPlaylists(userId);
            const normalized = (rows || []).map((r) => ({
                id: Number(r.id),
                user_id: Number(r.user_id),
                name: r.name,
                description: r.description || "",
                image_path: r.image_path || null,
                is_public: Number(r.is_public ?? 0),
                createdAt: r.created_at || null,
                updatedAt: r.updated_at || null,
                songCount: Number(r.song_count ?? 0),
            }));
            setPlaylists(normalized);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    // ✅ AUTO FETCH on app load + user change
    useEffect(() => {
        refresh();
    }, [refresh]);

    /* -------------------------------------------------- */
    /*                   ACTIONS                          */
    /* -------------------------------------------------- */

    const createPlaylist = async (name, description = "", isPublic = 1) => {
        if (!userId) throw new Error("Not logged in");

        const p = await createUserPlaylist({
            userId,
            name,
            description,
            is_public: isPublic ? 1 : 0,
        });

        await refresh();
        return String(p.id);
    };

    const removePlaylist = async (id) => {
        if (!userId) throw new Error("Not logged in");
        await deleteUserPlaylist({ userId, playlistId: Number(id) });
        await refresh();
    };

    const addSongToPlaylist = async (playlistId, songId) => {
        if (!userId) throw new Error("Not logged in");
        await addSongToUserPlaylist({
            userId,
            playlistId: Number(playlistId),
            songId: Number(songId),
        });
    };

    const removeSongFromPlaylist = async (playlistId, songId) => {
        if (!userId) throw new Error("Not logged in");
        await removeSongFromUserPlaylist({
            userId,
            playlistId: Number(playlistId),
            songId: Number(songId),
        });
    };

    // 🎬 YOUTUBE
    const addYoutubeToPlaylist = async (playlistId, ytVideoId) => {
        if (!userId) throw new Error("Not logged in");
        return apiAddYoutubeToPlaylist(
            Number(playlistId),
            Number(ytVideoId),
            Number(userId)
        );
    };

    const removeYoutubeFromPlaylist = async (playlistId, ytVideoId) => {
        if (!userId) throw new Error("Not logged in");
        return apiRemoveYoutubeFromPlaylist({
            playlistId: Number(playlistId),
            ytVideoId: Number(ytVideoId),
            userId: Number(userId),
        });
    };

    const getById = (id) =>
        playlists.find((p) => String(p.id) === String(id)) || null;

    const loadPlaylistDetail = async (playlistId) => {
        const viewerId = getCurrentUserId() || 0;
        if (!viewerId) throw new Error("Not logged in");
        return getUserPlaylist({
            userId: viewerId,
            playlistId: Number(playlistId),
        });
    };

    /* -------------------------------------------------- */
    /*                   MEMO VALUE                      */
    /* -------------------------------------------------- */

    const value = useMemo(
        () => ({
            playlists,
            loading,
            refresh,
            createPlaylist,
            removePlaylist,
            addSongToPlaylist,
            removeSongFromPlaylist,
            addYoutubeToPlaylist,
            removeYoutubeFromPlaylist,
            getById,
            loadPlaylistDetail,
        }),
        [playlists, loading, refresh]
    );

    return (
        <PlaylistContext.Provider value={value}>
            {children}
        </PlaylistContext.Provider>
    );
};
