import React, { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Home, Search, Compass, Library } from "lucide-react";

const TabItem = ({ active, label, onClick, Icon }) => (
  <button
    onClick={onClick}
    aria-label={label}
    aria-current={active ? "page" : undefined}
    className={`group relative flex flex-col items-center justify-center rounded-xl py-2 transition
      ${
        active
          ? "bg-white text-black"
          : "text-white/70 hover:text-white hover:bg-white/5"
      }
      active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40`}
  >
    {/* tiny top accent for active */}
    {active && (
      <span className="absolute -top-1 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-white/90" />
    )}
    <Icon size={20} className={active ? "opacity-100" : "opacity-90"} />
    <span className="mt-0.5 text-[11px] leading-none">{label}</span>
  </button>
);

const MobileNav = () => {
  const { pathname } = useLocation();
  const nav = useNavigate();

  const tabs = useMemo(
    () => [
      { key: "home", label: "Home", to: "/", Icon: Home },
      { key: "search", label: "Search", to: "/search", Icon: Search },
      { key: "explore", label: "Explore", to: "/explore", Icon: Compass },
      { key: "library", label: "Library", to: "/library", Icon: Library },
    ],
    []
  );

  const isActive = (to) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to + "/") || pathname === to;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 md:hidden" // ✅ only up to sm, hide on md/lg
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Primary"
    >
      <div className="mx-auto w-full max-w-3xl px-2">
        <div
          className="relative rounded-t-2xl border-t border-white/10 bg-[#0B0B0F]/90 shadow-[0_-8px_30px_-10px_rgba(0,0,0,0.6)]
                     supports-[backdrop-filter]:backdrop-blur"
        >
          {/* subtle gradient line */}
          <div className="pointer-events-none absolute -top-px left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

          <div className="grid grid-cols-4 gap-1 px-2 py-1">
            {tabs.map(({ key, label, to, Icon }) => (
              <TabItem
                key={key}
                label={label}
                Icon={Icon}
                active={isActive(to)}
                onClick={() => nav(to)}
              />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MobileNav;
