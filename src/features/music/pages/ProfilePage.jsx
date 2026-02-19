// src/features/music/pages/ProfilePage.jsx
import React, { useMemo, useState, useContext } from "react";
import Navbar from "../components/Navbar";
import EditProfileModal from "@/features/user/components/EditProfileModal";
import { useUserProfile } from "@/features/user/context/UserProfileContext";
import { usePlaylist } from "../playlists/context/PlaylistContext";
import { useNavigate } from "react-router-dom";
import {
    BadgeCheck,
    MapPin,
    Link as LinkIcon,
    Share2,
    Play,
    AtSign,
    LogOut,
    Pencil,
    Heart
} from "lucide-react";
import { PlayerContext } from "../player/context/PlayerContext";
import { logout } from "@/features/auth/lib/auth";
import { songsData } from "@/assets/assets";
import SongItem from "../components/SongItem";

/* ---------------- helpers ---------------- */
const getLikedIds = () => {
    try { return JSON.parse(localStorage.getItem("liked_song_ids") || "[]"); }
    catch { return []; }
};

/* ---------------- UI atoms ---------------- */
const Stat = ({ value, label }) => (
    <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-4 text-center shadow-sm">
        <div className="text-2xl font-semibold tracking-tight text-white">{value}</div>
        <div className="text-xs text-white/70 mt-1">{label}</div>
    </div>
);

const Button = ({ onClick, icon: Icon, children, title, variant = "solid", disabled }) => {
    const base =
        "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg font-medium transition active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 disabled:opacity-60";
    if (variant === "solid") {
        return (
            <button
                onClick={onClick}
                title={title}
                disabled={disabled}
                className={`${base} bg-blue-500 hover:bg-blue-400 text-white`}
            >
                {Icon && <Icon size={18} />} {children}
            </button>
        );
    }
    return (
        <button
            onClick={onClick}
            title={title}
            disabled={disabled}
            className={`${base} border border-white/12 bg-white/5 hover:bg-white/10 text-white`}
        >
            {Icon && <Icon size={18} />} {children}
        </button>
    );
};

/* ---------------- page ---------------- */
const ProfilePage = () => {
    const { profile, loading } = useUserProfile();
    const { playlists } = usePlaylist(); // counts only
    const navigate = useNavigate();
    const { playWithId, playFromLibrary } = useContext(PlayerContext);

    const [openEdit, setOpenEdit] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [copied, setCopied] = useState(false);

    const likedIds = useMemo(() => getLikedIds(), []);
    const likedSongs = useMemo(
        () => likedIds.map((id) => songsData.find((s) => s.id === id)).filter(Boolean).slice(0, 12),
        [likedIds]
    );

    const likedCount = likedIds.length;
    const playlistsCount = playlists.length;
    const firstPlayable = likedSongs[0] || songsData[0] || null;

    const doLogout = async () => {
        setLoggingOut(true);
        try { await logout(); }
        finally { setLoggingOut(false); navigate("/login", { replace: true }); }
    };

    const copyWebsiteLink = async () => {
        try {
            const url = window.location.origin;
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch { }
    };

    return (
        <>
            <Navbar />

            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
                {/* Skeleton */}
                {loading && (
                    <div className="mt-6 space-y-4">
                        <div className="h-44 w-full rounded-2xl bg-white/5 animate-pulse" />
                        <div className="h-7 w-1/2 rounded bg-white/5 animate-pulse" />
                        <div className="h-4 w-2/3 rounded bg-white/5 animate-pulse" />
                    </div>
                )}

                {!loading && (
                    <>
                        {/* ===== Header Card ===== */}
                        <section className="relative mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                            {/* Cover */}
                            <div
                                className="h-28 sm:h-36 md:h-48 lg:h-56 w-full"
                                style={
                                    profile.coverUrl
                                        ? { backgroundImage: `url(${profile.coverUrl})`, backgroundSize: "cover", backgroundPosition: "center" }
                                        : { background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)" }
                                }
                                aria-label="Profile cover"
                            />
                            {/* Readability overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

                            <div className="px-5 sm:px-7 lg:px-10 pb-6 sm:pb-8 -mt-8 sm:-mt-10 relative">
                                <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-7">
                                    {/* Avatar */}
                                    <div className="shrink-0">
                                        <div className="w-22 h-22 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-xl ring-4 ring-black overflow-hidden bg-white/5 grid place-items-center shadow-sm">
                                            {profile.avatarUrl ? (
                                                <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-3xl sm:text-4xl font-semibold">{(profile.name || "U").slice(0, 1)}</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Identity */}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h1
                                                className="font-semibold tracking-tight truncate [font-size:clamp(22px,4vw,38px)] text-white"
                                                title={profile.name}
                                            >
                                                {profile.name}
                                            </h1>
                                            {profile.verified && (
                                                <BadgeCheck size={20} className="text-blue-400 translate-y-[1px]" title="Verified" />
                                            )}
                                        </div>

                                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-white/75">
                                            {profile.username && (
                                                <span className="inline-flex items-center gap-1.5 text-sm">
                                                    <AtSign size={14} /> {profile.username}
                                                </span>
                                            )}
                                            {profile.email && (
                                                <span className="text-sm text-white/60 truncate max-w-full sm:max-w-[60%]" title={profile.email}>
                                                    {profile.email}
                                                </span>
                                            )}
                                        </div>

                                        {profile.bio && (
                                            <p className="mt-2 text-white/85 leading-relaxed break-words text-sm sm:text-base">
                                                {profile.bio}
                                            </p>
                                        )}

                                        <div className="mt-2 flex flex-wrap items-center gap-3 text-white/75 text-sm">
                                            {profile.location && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <MapPin size={14} /> {profile.location}
                                                </span>
                                            )}
                                            {profile.website && (
                                                <a
                                                    href={profile.website}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 hover:underline"
                                                >
                                                    <LinkIcon size={14} /> Website
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="w-full sm:w-auto grid grid-cols-2 sm:grid-cols-1 gap-2">
                                        {/* <Button onClick={() => { if (firstPlayable) playWithId(firstPlayable.id); }} icon={Play} title="Play something">
                                            Play now
                                        </Button> */}
                                        <Button onClick={() => setOpenEdit(true)} icon={Pencil} title="Edit profile" variant="outline">
                                            Edit Profile
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* ===== Stats + Secondary Actions ===== */}
                        <section className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                <Stat value={playlistsCount} label="Playlists" />
                                {/* <Stat value={likedCount} label="Liked" /> */}
                                {/* <Stat value="—" label="Following" /> */}
                            </div>

                            <div className="lg:col-span-2 flex items-center justify-start lg:justify-end gap-3">
                                <Button
                                    onClick={copyWebsiteLink}
                                    icon={Share2}
                                    title="Share Music4U with friends"
                                    variant="outline"
                                >
                                    {copied ? "Website Link Copied!" : "Invite Friends"}
                                </Button>
                                <Button
                                    onClick={async () => { if (!loggingOut) await doLogout(); }}
                                    icon={LogOut}
                                    title="Logout"
                                    variant="outline"
                                    disabled={loggingOut}
                                >
                                    {loggingOut ? (
                                        <span className="inline-flex items-center gap-2">
                                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                            </svg>
                                            Logging out…
                                        </span>
                                    ) : "Logout"}
                                </Button>
                            </div>
                        </section>

                        {/* ===== Security Section ===== */}
                        {/* {profile.authProvider === "google" && !profile.hasPassword && (
                            <section className="mt-6 rounded-2xl border border-yellow-400/20 bg-yellow-400/5 p-5">
                                <h3 className="text-lg font-semibold text-white">Security</h3>
                                <p className="mt-1 text-sm text-white/70">
                                    You signed in using Google. Set a password to enable email login and
                                    password recovery.
                                </p>

                                <div className="mt-4">
                                    <Button
                                        onClick={() => navigate("/set-password")}
                                        variant="outline"
                                    >
                                        Set Password
                                    </Button>
                                </div>
                            </section>
                        )} */}

                        {/* ===== Highlights (Liked only) ===== */}
                        {/* <section className="mt-8 mb-8">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-lg sm:text-xl font-semibold inline-flex items-center gap-2 text-white">
                                    <span className="inline-grid place-items-center rounded-md p-2 bg-white/10">
                                        <Heart size={18} className="text-white/80" />
                                    </span>
                                    Highlights
                                </h3>
                                <span className="text-xs sm:text-sm text-white/60">Your liked tracks</span>
                            </div>

                            {likedSongs.length === 0 ? (
                                <div className="text-white/75">You haven’t liked any songs yet.</div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                    {likedSongs.map((s) => (
                                        <div key={s.id} className="min-w-0">
                                            <div className="rounded-xl border border-white/10 bg-white/5">
                                                <SongItem
                                                    id={s.id}
                                                    name={s.name}
                                                    image={s.image}
                                                    desc={s.desc}
                                                    onPlay={playFromLibrary}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section> */}
                    </>
                )}
            </div>

            <EditProfileModal open={openEdit} onClose={() => setOpenEdit(false)} />
        </>
    );
};

export default ProfilePage;
