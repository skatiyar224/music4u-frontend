import React, { createContext, useContext, useState } from "react";

const Ctx = createContext(null);
export const useAdminLayout = () => useContext(Ctx);

export const AdminLayoutProvider = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    return (
        <Ctx.Provider value={{ isSidebarOpen, setIsSidebarOpen, isMobileSidebarOpen, setIsMobileSidebarOpen }}>
            {children}
        </Ctx.Provider>
    );
};
