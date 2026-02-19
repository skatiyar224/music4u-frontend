import React from "react";
import { Outlet } from "react-router-dom";
import { AdminLayoutProvider } from "./AdminLayoutContext";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import AdminFooter from "./AdminFooter";

const AdminShell = () => {
    return (
        <AdminLayoutProvider>
            <div className="min-h-screen bg-white/90 text-white">
                <div className="flex h-screen overflow-hidden">
                    <AdminSidebar />
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <AdminHeader />
                        <main className="flex-1 overflow-auto p-1">
                            <Outlet />
                        </main>
                        <AdminFooter />
                    </div>
                </div>
            </div>
        </AdminLayoutProvider>
    );
};

export default AdminShell;
