import React from "react";
import { useAdminLayout } from "./AdminLayoutContext";
import { useNavigate } from "react-router-dom";
import { getAdminUser, adminSignOut } from "@/features/admin/lib/adminAuth";
import { Menu, LogOut } from "lucide-react";

const AdminHeader = () => {
    const { isSidebarOpen, setIsSidebarOpen, setIsMobileSidebarOpen } = useAdminLayout();
    const admin = getAdminUser();
    const nav = useNavigate();

    const name = admin?.name || "Admin";
    const initials = (name || "A").trim().charAt(0).toUpperCase();

    const handleLogout = () => {
        adminSignOut();
        nav("/admin/login", { replace: true });
    };

    return (
        <header
            className="
                h-14 px-3 sm:px-5 flex items-center justify-between
                border-b border-slate-200
                bg-white/95 backdrop-blur
                text-slate-900
                shadow-sm
            "
        >
            {/* LEFT: brand + sidebar triggers */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                {/* Mobile: open overlay */}
                <button
                    type="button"
                    className="
                        lg:hidden inline-flex items-center justify-center
                        p-2 rounded-lg
                        bg-slate-100 border border-slate-200
                        text-slate-600 hover:bg-slate-200 hover:text-slate-900
                        transition-colors
                    "
                    onClick={() => setIsMobileSidebarOpen(true)}
                    aria-label="Open menu"
                >
                    <Menu className="w-4 h-4" />
                </button>

                {/* Desktop: collapse/expand rail */}
                <button
                    type="button"
                    className="
                        hidden lg:inline-flex items-center justify-center
                        p-2 rounded-lg
                        bg-slate-100 border border-slate-200
                        text-slate-600 hover:bg-slate-200 hover:text-slate-900
                        transition-colors
                    "
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    aria-label="Toggle sidebar"
                >
                    <Menu className="w-4 h-4" />
                </button>

                {/* Title */}
                <div className="flex flex-col min-w-0 ml-1">
                    <span className="text-sm sm:text-base font-semibold tracking-tight truncate">
                        Admin Panel
                    </span>
                    <span className="text-[11px] text-slate-500 hidden sm:block">
                        Music platform control center
                    </span>
                </div>
            </div>

            {/* RIGHT: user chip + logout */}
            <div className="flex items-center gap-3 sm:gap-4">
                {/* user chip */}
                <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-sky-100 border border-sky-300 flex items-center justify-center text-xs font-semibold text-sky-700">
                        {initials}
                    </div>
                    <div className="hidden sm:flex flex-col min-w-0">
                        <span className="text-xs font-medium truncate text-slate-800">
                            {name}
                        </span>
                        <span className="text-[11px] text-slate-500 truncate">
                            Super Admin
                        </span>
                    </div>
                </div>

                {/* Logout button */}
                <button
                    type="button"
                    onClick={handleLogout}
                    className="
                        inline-flex items-center gap-1.5 sm:gap-2
                        rounded-lg px-2.5 sm:px-3 py-1.5
                        bg-sky-500 text-white text-xs sm:text-sm font-medium
                        hover:bg-sky-400
                        shadow-sm
                        transition-colors
                    "
                    aria-label="Logout"
                >
                    <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Logout</span>
                </button>
            </div>
        </header>
    );
};

export default AdminHeader;
