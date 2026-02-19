import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    Music2,
    LibraryBig,
    ListMusic,
    LayoutDashboard,
    ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

const API_BASE = import.meta.env.VITE_API_BASE_URL;
const ADMIN_KEY = import.meta.env.VITE_ADMIN_API_KEY;
const headersAuth = { "X-ADMIN-AUTH": ADMIN_KEY };

const StatCard = ({ icon: Icon, label, value, subLabel, loading }) => (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
            <div>
                <div className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
                    {label}
                </div>
                <div className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900">
                    {loading ? "…" : value}
                </div>
                {subLabel && (
                    <div className="mt-1 text-[11px] text-slate-500">
                        {subLabel}
                    </div>
                )}
            </div>
            <div className="h-10 w-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center">
                <Icon className="w-5 h-5 text-sky-500" />
            </div>
        </div>

        {/* subtle gradient highlight */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-sky-100/80 via-transparent to-transparent" />
    </div>
);

const QuickAction = ({ icon: Icon, label, desc, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="
            group w-full flex items-center justify-between gap-3
            rounded-xl border border-slate-200 bg-white
            px-3.5 py-3 text-left
            hover:bg-sky-50 hover:border-sky-200 hover:shadow-[0_0_0_1px_rgba(56,189,248,0.25)]
            transition-all
        "
    >
        <div className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                <Icon className="w-4.5 h-4.5 text-sky-500" />
            </div>
            <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 truncate">
                    {label}
                </div>
                {desc && (
                    <div className="text-[11px] text-slate-500 truncate">
                        {desc}
                    </div>
                )}
            </div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-500 flex-shrink-0" />
    </button>
);

const Dashboard = () => {
    const nav = useNavigate();

    const [stats, setStats] = useState({
        total_users: 0,
        total_playlists: 0,
        total_tracks: 0,
    });
    const [loadingStats, setLoadingStats] = useState(false);

    const loadStats = async () => {
        setLoadingStats(true);
        try {
            const url = new URL(`${API_BASE}/index.php`);
            url.searchParams.set("q", "admin.stats.dashboard");

            const res = await fetch(url.toString(), { headers: headersAuth });

            let data = null;
            try {
                data = await res.json();
            } catch {
                // ignore parse errors
            }

            if (res.ok && data?.success) {
                setStats({
                    total_users: Number(data.total_users ?? 0),
                    total_playlists: Number(data.total_playlists ?? 0),
                    total_tracks: Number(data.total_tracks ?? 0),
                });
            } else {
                toast.error(data?.message || "Failed to load dashboard stats");
            }
        } catch {
            toast.error("Network error while loading stats");
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        loadStats();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="space-y-6 sm:space-y-7">
            {/* Page header */}
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 px-4 sm:px-6 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 shadow-sm">
                <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-sky-600 mb-1.5">
                        <span className="inline-flex h-5 items-center rounded-full bg-sky-50 px-2 border border-sky-200">
                            <LayoutDashboard className="w-3.5 h-3.5 mr-1" />
                            Overview
                        </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
                        Admin Dashboard
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-xl">
                        Monitor users, tracks and playlists at a glance. Use quick actions
                        to jump straight into daily tasks.
                    </p>
                </div>

                <div className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-1">
                        <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                        System status:{" "}
                        <span className="font-medium text-emerald-700">
                            Online
                        </span>
                    </span>
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard
                    label="Total Users"
                    value={stats.total_users}
                    subLabel="Registered listeners"
                    icon={Users}
                    loading={loadingStats}
                />
                <StatCard
                    label="Playlists"
                    value={stats.total_playlists}
                    subLabel="Curated & user playlists"
                    icon={ListMusic}
                    loading={loadingStats}
                />
                <StatCard
                    label="Tracks Uploaded"
                    value={stats.total_tracks}
                    subLabel="Available in the library"
                    icon={Music2}
                    loading={loadingStats}
                />
            </div>

            {/* Main content blocks */}
            <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)]">
                {/* Quick actions */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                            Quick Actions
                        </h3>
                        <span className="text-[11px] text-slate-500">
                            Frequently used admin tasks
                        </span>
                    </div>

                    <div className="space-y-2">
                        <QuickAction
                            icon={Music2}
                            label="Upload & Manage Songs"
                            desc="Create new tracks or edit existing ones"
                            onClick={() => nav("/admin/masters/songs")}
                        />
                        <QuickAction
                            icon={LibraryBig}
                            label="Manage Albums & Genres"
                            desc="Organise music library into albums & moods"
                            onClick={() => nav("/admin/masters/albums")}
                        />
                        <QuickAction
                            icon={ListMusic}
                            label="Review Playlists"
                            desc="Check playlist masters and mappings"
                            onClick={() => nav("/admin/masters/playlists")}
                        />
                        <QuickAction
                            icon={Users}
                            label="View Users"
                            desc="See your registered user list"
                            onClick={() => nav("/admin/users")}
                        />
                    </div>
                </div>

                {/* Right side: insights / notes */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-sm">
                    <div>
                        <h3 className="text-sm sm:text-base font-semibold text-slate-900 mb-1">
                            Today&apos;s Snapshot
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mb-3">
                            Use Song, Album, Genre and Playlist masters to keep your library
                            clean. A tidy catalog improves search and recommendation quality
                            for end users.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700">
                        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                            <div className="text-slate-500 mb-1">Tips</div>
                            <ul className="list-disc list-inside space-y-0.5">
                                <li>Keep inactive genres minimal</li>
                                <li>Add covers for all albums</li>
                            </ul>
                        </div>
                        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                            <div className="text-slate-500 mb-1">Shortcuts</div>
                            <ul className="list-disc list-inside space-y-0.5">
                                <li>Song Master → audio uploads</li>
                                <li>Genre Master → mood curation</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
