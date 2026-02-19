// src/layout/AppShell.jsx
import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "@/layout/Sidebar";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import MobileNav from "@/features/music/components/MobileNav";
import DisplayLayout from "@/features/music/components/Display";
import { UserProfileProvider } from "@/features/user/context/UserProfileContext";

const AppShell = () => {
    const location = useLocation();

    // 🔥 Hide footer on blog detail page
    const hideFooter = location.pathname.startsWith("/blogs/");

    return (
        <UserProfileProvider>
            <div className="h-screen bg-black">
                <SiteHeader />
                {/* Main area */}
                <div className="h-full flex">
                    <Sidebar />
                    <DisplayLayout>
                        <Outlet />
                    </DisplayLayout>
                </div>
                {/* ✅ Footer condition */}
                {!hideFooter && <SiteFooter />}

                {/* ✅ MobileNav spacer (ONLY mobile) */}
                <div className="h-16 md:hidden" />

                {/* Bottom mobile navigation stays */}
                <MobileNav />
            </div>
        </UserProfileProvider>
    );
};

export default AppShell;
