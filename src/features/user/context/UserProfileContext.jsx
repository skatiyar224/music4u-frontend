import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    useCallback,
} from "react";
import { getAuth, me } from "@/features/auth/lib/auth";

const LS_PROFILE = "app_user_profile";
const LS_AUTH = "auth.v1";
const Ctx = createContext(null);

const API_BASE = import.meta.env.VITE_API_BASE_URL;

const DEFAULT_PROFILE = {
    // server se aayenge:
    id: null,
    name: "Sample User",
    email: "",
    username: "sampleuser",
    authProvider: "manual",
    hasPassword: true,
    avatarUrl: "",
    // client-only/preferences:
    bio: "Music lover • Playlist curator • Always discovering new vibes",
    location: "India",
    website: "",
    coverUrl: "",
    stats: { followers: 1280, following: 56, playlists: 0 },
    verified: true,
};

const toWebUrl = (p) => {
    if (!p) return "";
    // ✅ Google avatar already full URL
    if (p.startsWith("http")) return p;
    // ✅ Local avatar
    return `${API_BASE}/public/${String(p).replace(/^\/+/, "")}`;
};

const slugify = (s = "") =>
    s
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "")
        .slice(0, 24) || "user";

export const useUserProfile = () => useContext(Ctx);

export const UserProfileProvider = ({ children }) => {
    const [profile, setProfile] = useState(DEFAULT_PROFILE);
    const [loading, setLoading] = useState(true);

    const hydrateFromAuth = useCallback(async () => {
        const a = getAuth();
        if (!a) {
            setProfile(DEFAULT_PROFILE);
            setLoading(false);
            return;
        }
        try {
            const u = await me(); // { id, name, email, avatar_path }
            const uname =
                profile.username && profile.username !== DEFAULT_PROFILE.username
                    ? profile.username
                    : slugify(u?.name || u?.email?.split("@")[0] || "user");

            setProfile((prev) => ({
                ...DEFAULT_PROFILE,
                bio: prev.bio,
                location: prev.location,
                website: prev.website,
                coverUrl: prev.coverUrl,
                stats: prev.stats,

                id: u?.id ?? prev.id,
                name: u?.name || prev.name,
                email: u?.email || prev.email,
                username: uname,
                avatarUrl: u?.avatar_path ? toWebUrl(u.avatar_path) : prev.avatarUrl,

                authProvider: u?.auth_provider || "manual",
                hasPassword: !!u?.has_password,
                verified: true,
            }));
        } catch {
            // token invalid? leave defaults; RequireAuth already redirect karega
        } finally {
            setLoading(false);
        }
    }, [profile.username]);

    // 1) fast preload from localStorage
    useEffect(() => {
        try {
            const raw = localStorage.getItem(LS_PROFILE);
            if (raw) {
                const cached = JSON.parse(raw);
                setProfile((p) => ({ ...p, ...cached }));
            }
        } catch { }
        // 2) then real server hydrate
        hydrateFromAuth();
    }, [hydrateFromAuth]);

    // persist profile locally
    useEffect(() => {
        try {
            localStorage.setItem(LS_PROFILE, JSON.stringify(profile));
        } catch { }
    }, [profile]);

    // react to login/logout from other tabs
    useEffect(() => {
        const onStorage = (e) => {
            if (e.key === LS_AUTH) hydrateFromAuth();
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, [hydrateFromAuth]);

    const updateProfile = useCallback((patch) => {
        // never drop server id/email accidentally
        setProfile((p) => ({ ...p, ...patch, id: p.id, email: p.email }));
    }, []);

    const value = useMemo(
        () => ({ profile, updateProfile, loading, refresh: hydrateFromAuth }),
        [profile, updateProfile, loading, hydrateFromAuth]
    );

    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
