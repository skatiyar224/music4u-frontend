import React from "react";

const AdminFooter = () => (
    <footer
        className="
            h-10 px-4
            border-t border-slate-200
            bg-slate-50
            text-[11px] sm:text-xs
            flex items-center justify-between
            text-slate-500
        "
    >
        <span className="truncate">
            © {new Date().getFullYear()} Music Admin. All rights reserved.
        </span>
        <span className="hidden sm:inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            <span className="tracking-wide">System status: Online</span>
        </span>
    </footer>
);

export default AdminFooter;
