// src/layout/SiteHeader.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Headphones, Compass, Search, Library, User } from "lucide-react";
import Logo from "@/assets/logo_music.png";
import { useUserProfile } from "@/features/user/context/UserProfileContext";
import { useAuth } from "@/features/auth/context/AuthContext";

const navItems = [
  { label: "Home", path: "/", icon: Headphones },
  { label: "Explore", path: "/explore", icon: Compass },
  { label: "Search", path: "/search", icon: Search },
  { label: "Library", path: "/library", icon: Library },
];

const SiteHeader = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { profile } = useUserProfile();
  const { isLoggedIn } = useAuth(); // ✅ FIX

  const initial =
    (profile?.name || profile?.username || profile?.email || "S")
      .toString()
      .trim()
      .charAt(0)
      .toUpperCase() || "S";

  const isActive = (itemPath) => {
    if (itemPath === "/")
      return pathname === "/" || pathname.startsWith("/album");
    return pathname.startsWith(itemPath);
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="relative border-b border-white/20 bg-white/8 backdrop-blur-2xl">
        {/* cinematic/glass overlays */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/45" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/14 via-white/6 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/18 via-transparent to-transparent" />
        <div className="pointer-events-none absolute -left-24 top-0 h-full w-60 rotate-12 bg-white/10 blur-2xl" />

        <div className="mx-auto max-w-7xl px-3 sm:px-4">
          <div className="flex items-center justify-between gap-2 py-3">
            {/* Brand */}
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group flex min-w-0 items-center gap-2 rounded-2xl px-2 py-1 transition hover:bg-white/10"
              aria-label="Go to home"
              title="Home"
            >
              <img
                src={Logo}
                alt="Music Logo"
                className="h-9 md:h-11 lg:14 w-auto shrink-0 drop-shadow-[0_6px_18px_rgba(0,0,0,0.25)]"
              />

              <div className="min-w-0 text-left hidden xs:block">
                <p className="truncate text-sm font-semibold leading-tight text-white drop-shadow">
                  Music4U
                </p>
                <p className="truncate text-[11px] text-white/70">
                  Sound that feels different
                </p>
              </div>
            </button>

            {/* Nav (md+) */}
            <nav className="hidden md:flex min-w-0 items-center gap-1 rounded-full border border-white/25 bg-white/10 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
              {navItems.map(({ label, path, icon: Icon }) => {
                const active = isActive(path);
                return (
                  <button
                    key={path}
                    type="button"
                    onClick={() => navigate(path)}
                    className={[
                      "relative inline-flex items-center gap-2 rounded-full",
                      "px-3 lg:px-4 py-2",
                      "text-xs font-semibold transition",
                      "outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                      active
                        ? "text-black"
                        : "text-white/85 hover:bg-white/12 hover:text-white",
                    ].join(" ")}
                  >
                    {active && (
                      <span className="absolute inset-0 -z-10 rounded-full bg-white/85 shadow-[0_10px_25px_rgba(0,0,0,0.18)] ring-1 ring-white/40" />
                    )}
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="hidden lg:inline">{label}</span>
                    <span className="lg:hidden">{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {!isLoggedIn ? (
                // 🔓 LOGIN ICON (Guest)
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="relative inline-flex items-center justify-center h-9 w-9 rounded-full
                    border border-white/25 bg-white/10 text-white
                    hover:bg-white/20 transition"
                  title="Login"
                >
                  <User className="h-5 w-5" />
                </button>
              ) : (
                // 🔐 PROFILE ICON (Logged In)
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="relative inline-flex items-center justify-center h-9 w-9 rounded-full
                    border border-white/25 bg-white/10 text-white font-bold
                    hover:bg-white/20 transition"
                  title="Profile"
                >
                  {initial}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* local util for xs:block */}
      <style>{`
        @media (min-width: 360px) { .xs\\:block { display: block; } }
      `}</style>
    </header>
  );
};

export default SiteHeader;
