import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAdminLayout } from "./AdminLayoutContext";
import {
    LayoutDashboard,
    Users,
    ChevronDown,
    ChevronRight,
    LibraryBig,
    Album,
    Music,
    Tag,
    FileText,              // 👈 NEW icon for Category Master
} from "lucide-react";

/* ---------- Small row item (link) ---------- */
const Row = ({ icon: Icon, label, active, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className={`
            group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
            transition-all duration-150
            ${active
                ? "bg-sky-50 text-sky-800 border border-sky-200 shadow-sm"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            }
        `}
    >
        {active && (
            <span className="absolute -left-1 top-1/2 -translate-y-1/2 h-7 w-[3px] rounded-full bg-sky-500" />
        )}

        <Icon
            className={`w-4 h-4 transition-colors ${active
                ? "text-sky-500"
                : "text-slate-400 group-hover:text-sky-500"
                }`}
        />
        <span className="truncate">{label}</span>
    </button>
);

/* ---------- Section label ---------- */
const SectionLabel = ({ children }) => (
    <div className="px-4 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        {children}
    </div>
);

/* ---------- Collapsible group ---------- */
const Collapsible = ({
    icon: Icon,
    label,
    open,
    onToggle,
    active,
    children,
}) => (
    <div className="px-2">
        <button
            type="button"
            onClick={onToggle}
            className={`
                w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs sm:text-sm
                transition-all duration-150
                ${active || open
                    ? "bg-slate-100 text-slate-900 border border-slate-200 shadow-sm"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }
            `}
        >
            <span className="flex items-center gap-3">
                <Icon
                    className={`w-4 h-4 ${active || open ? "text-sky-500" : "text-slate-400"
                        }`}
                />
                <span className="truncate">{label}</span>
            </span>
            {open ? (
                <ChevronDown className="w-4 h-4 text-slate-400" />
            ) : (
                <ChevronRight className="w-4 h-4 text-slate-400" />
            )}
        </button>

        {open && (
            <div className="mt-1 ml-3 pl-3 border-l border-slate-200 space-y-1.5">
                {children}
            </div>
        )}
    </div>
);

const AdminSidebar = () => {
    const nav = useNavigate();
    const { pathname } = useLocation();
    const {
        isSidebarOpen,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
    } = useAdminLayout();

    // route based flags
    const isDashboard = pathname === "/admin" || pathname === "/admin/";
    const isUsers = pathname.startsWith("/admin/users");

    const isSongs = pathname.startsWith("/admin/masters/songs");
    const isAlbums = pathname.startsWith("/admin/masters/albums");
    const isGenres = pathname.startsWith("/admin/masters/genres");
    const isPlaylists = pathname.startsWith("/admin/masters/playlists");

    // 👇 NEW: category master flag (exact route you asked)
    const isCategoryMaster = pathname.startsWith("/admin/master/category");

    // 👇 NEW: Blog master flag (exact route you asked)
    const isBlogs = pathname.startsWith("/admin/masters/blogs");

    // 👇 NEW: Manager master flag (exact route you asked)
    const isManager = pathname.startsWith("/admin/masters/sections");

    // open states
    const [userOpen, setUserOpen] = useState(() => isUsers);
    const [songOpen, setSongOpen] = useState(() => isSongs);
    const [albumOpen, setAlbumOpen] = useState(() => isAlbums);
    const [genreOpen, setGenreOpen] = useState(() => isGenres);
    const [playlistOpen, setPlaylistOpen] = useState(() => isPlaylists);

    // 👇 NEW: collapsible state for Category Master
    const [categoryOpen, setCategoryOpen] = useState(() => isCategoryMaster);

    // 👇 NEW: collapsible state for Blog Master
    const [blogOpen, setBlogOpen] = useState(() => isBlogs);

    // 👇 NEW: collapsible state for Manager Master
    const [managerOpen, setManagerOpen] = useState(() => isManager);

    // helper: navigate + close mobile sidebar
    const go = (path) => {
        nav(path);
        setIsMobileSidebarOpen(false);
    };

    const SidebarInner = () => (
        <div className="h-full flex flex-col bg-slate-50 text-slate-900">
            {/* Brand / top */}
            <div className="px-4 py-4 border-b border-slate-200 bg-white">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center shadow-sm">
                        <LayoutDashboard className="w-4.5 h-4.5 text-sky-600" />
                    </div>
                    <div className="min-w-0">
                        <div className="text-sm font-semibold tracking-tight truncate">
                            Music Admin
                        </div>
                        <div className="text-[11px] text-slate-500">
                            Control panel
                        </div>
                    </div>
                </div>
            </div>

            {/* scrollable nav */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <SectionLabel>Main</SectionLabel>
                <div className="px-2 space-y-1">
                    <Row
                        icon={LayoutDashboard}
                        label="Dashboard"
                        active={isDashboard}
                        onClick={() => go("/admin")}
                    />
                </div>

                <SectionLabel>All Masters</SectionLabel>

                {/* Song Master */}
                <Collapsible
                    icon={Music}
                    label="Songs Master"
                    open={songOpen}
                    onToggle={() => setSongOpen((v) => !v)}
                    active={isSongs}
                >
                    <Row
                        icon={Music}
                        label="Songs List"
                        active={isSongs}
                        onClick={() => go("/admin/masters/songs")}
                    />

                    <Row
                        icon={Music}
                        label="YT Songs List"
                        active={pathname.startsWith("/admin/masters/YTsongs")}
                        onClick={() => go("/admin/masters/YTsongs")}
                    />
                </Collapsible>

                {/* Album Master */}
                <Collapsible
                    icon={Album}
                    label="Album Master"
                    open={albumOpen}
                    onToggle={() => setAlbumOpen((v) => !v)}
                    active={isAlbums}
                >
                    <Row
                        icon={Album}
                        label="Albums List"
                        active={isAlbums}
                        onClick={() => go("/admin/masters/albums")}
                    />
                </Collapsible>

                {/* Genre Master */}
                <Collapsible
                    icon={LibraryBig}
                    label="Genre Master"
                    open={genreOpen}
                    onToggle={() => setGenreOpen((v) => !v)}
                    active={isGenres}
                >
                    <Row
                        icon={LibraryBig}
                        label="Genres List"
                        active={isGenres}
                        onClick={() => go("/admin/masters/genres")}
                    />
                </Collapsible>

                {/* 👇 NEW: Category Master */}
                <Collapsible
                    icon={Tag}
                    label="Category Master"
                    open={categoryOpen}
                    onToggle={() => setCategoryOpen((v) => !v)}
                    active={isCategoryMaster}
                >
                    <Row
                        icon={Tag}
                        label="Category List"
                        active={isCategoryMaster}
                        onClick={() => go("/admin/masters/category")}
                    />
                </Collapsible>

                {/* Playlist Master */}
                <Collapsible
                    icon={Users}
                    label="Playlist Master"
                    open={playlistOpen}
                    onToggle={() => setPlaylistOpen((v) => !v)}
                    active={isPlaylists}
                >
                    <Row
                        icon={Users}
                        label="Playlists List"
                        active={isPlaylists}
                        onClick={() => go("/admin/masters/playlists")}
                    />
                </Collapsible>

                {/* Blog Master */}
                <Collapsible
                    icon={FileText}
                    label="Blog Master"
                    open={blogOpen}
                    onToggle={() => setBlogOpen(v => !v)}
                    active={isBlogs}
                >
                    <Row
                        icon={FileText}
                        label="Blogs List"
                        active={isBlogs}
                        onClick={() => go("/admin/masters/blogs")}
                    />
                </Collapsible>

                {/* Manager Master */}
                <Collapsible
                    icon={FileText}
                    label="Manager Master"
                    open={managerOpen}
                    onToggle={() => setManagerOpen(v => !v)}
                    active={isManager}
                >
                    <Row
                        icon={FileText}
                        label="Section List"
                        active={isManager}
                        onClick={() => go("/admin/masters/sections")}
                    />
                </Collapsible>

                {/* User Master */}
                <Collapsible
                    icon={Users}
                    label="User Master"
                    open={userOpen}
                    onToggle={() => setUserOpen((v) => !v)}
                    active={isUsers}
                >
                    <Row
                        icon={Users}
                        label="User List"
                        active={isUsers}
                        onClick={() => go("/admin/users")}
                    />
                </Collapsible>
            </div>

            {/* Footer / logout placeholder */}
            <div className="mt-auto px-4 py-3 border-t border-slate-200 bg-white">
                <div className="w-full rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 flex items-center justify-between border border-slate-200">
                    <span className="font-medium">Logout</span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </div>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop rail */}
            <aside
                className={`
                    hidden lg:block h-full border-r border-slate-200
                    transition-[width] duration-300 overflow-hidden
                    bg-slate-50
                    ${isSidebarOpen ? "w-64" : "w-0"}
                `}
            >
                {isSidebarOpen && <SidebarInner />}
            </aside>

            {/* Mobile overlay */}
            <div
                className={`lg:hidden ${isMobileSidebarOpen ? "fixed inset-0 z-50" : "hidden"
                    }`}
            >
                <div
                    className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
                    onClick={() => setIsMobileSidebarOpen(false)}
                />
                <aside className="absolute left-0 top-0 h-full w-72 max-w-[80vw] bg-white border-r border-slate-200 shadow-2xl">
                    <SidebarInner />
                </aside>
            </div>
        </>
    );
};

export default AdminSidebar;
