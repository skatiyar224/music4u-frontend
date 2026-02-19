import { createContext, useContext, useState } from "react";

const LayoutContext = createContext(null);

export const useLayout = () => useContext(LayoutContext);

export const LayoutProvider = ({ children }) => {
    // lg screens: open/close should shrink/expand main content
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // <lg screens: overlay open/close
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    return (
        <LayoutContext.Provider
            value={{ isSidebarOpen, setIsSidebarOpen, isMobileSidebarOpen, setIsMobileSidebarOpen }}
        >
            {children}
        </LayoutContext.Provider>
    );
};
