import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { isAdminAuthed } from "@/features/admin/lib/adminAuth";

const RequireAdmin = ({ children }) => {
    const authed = isAdminAuthed();
    const loc = useLocation();
    if (!authed) return <Navigate to="/admin/login" state={{ from: loc }} replace />;
    return children;
};

export default RequireAdmin;
