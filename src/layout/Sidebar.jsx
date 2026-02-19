import React, { useMemo, useState } from "react";
import { FileText } from "lucide-react";
import { assets } from "../assets/assets";
import { useNavigate, useLocation } from "react-router-dom";
import { useLayout } from "./context/LayoutContext";
import { usePlaylist } from "../features/music/playlists/context/PlaylistContext";
import NewPlaylistModal from "../features/music/playlists/components/NewPlaylistModal";
import { useAuth } from "@/features/auth/context/AuthContext";

/* -------------------------------------------------- */
/*                     UI Pieces                      */
/* -------------------------------------------------- */

const IconBtn = ({ label, active, onClick, children, compact }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    aria-current={active ? "page" : undefined}
    title={label}
    className={[
      "group relative flex items-center gap-3 rounded-xl px-3 py-2 transition",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/35",
      active ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10 hover:text-white",
    ].join(" ")}
  >
    <span
      className={[
        "grid h-9 w-9 place-items-center rounded-xl border",
        active ? "border-white/20 bg-white/10" : "border-white/10 bg-white/5 group-hover:bg-white/8",
      ].join(" ")}
    >
      {children}
    </span>

    {!compact && (
      <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
        {/* LEFT : label */}
        <span className="truncate text-[14px] font-semibold">
          {label}
        </span>

        {/* RIGHT : status */}
        <span
          className={[
            "shrink-0 rounded-full px-2 py-[2px] text-[10px] font-semibold",
            active
              ? "bg-white text-black"
              : "bg-white/10 text-white/60",
          ].join(" ")}
        >
          {active ? "Active" : "Open"}
        </span>

      </span>
    )}

    {/* active indicator */}
    <span
      className={[
        "ml-auto h-6 w-1 rounded-full transition",
        active ? "bg-white/80" : "bg-transparent group-hover:bg-white/20",
      ].join(" ")}
    />
  </button>
);

const SectionTitle = ({ children, compact, right }) => (
  <div className="flex items-center justify-between gap-2 px-3 pt-3">
    {!compact && <p className="text-[12px] font-semibold tracking-wide text-white/70">{children}</p>}
    {right ? <div className="ml-auto">{right}</div> : <span />}
  </div>
);

const Chip = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={[
      "rounded-full px-3 py-1 text-[11px] font-semibold transition",
      active
        ? "bg-white text-black"
        : "bg-white/8 text-white/75 hover:bg-white/12 hover:text-white",
    ].join(" ")}
  >
    {label}
  </button>
);

const PlaylistRow = ({ p, active, compact, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={p.description || p.name}
    className={[
      "group flex w-full items-center gap-3 rounded-xl px-3 py-2 transition",
      active ? "bg-white/12" : "hover:bg-white/8",
    ].join(" ")}
  >
    <span
      className={[
        "grid h-10 w-10 shrink-0 place-items-center rounded-xl border",
        active ? "border-white/20 bg-white/10" : "border-white/10 bg-white/5 group-hover:bg-white/8",
      ].join(" ")}
    >
      <img className="h-4 w-4 opacity-85" src={assets.queue_icon} alt="" />
    </span>

    {!compact && (
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-white/90">{p.name}</span>
        <span className="block truncate text-[11px] text-white/55">
          {p.description || "Playlist"}
        </span>
      </span>
    )}

    <span
      className={[
        "ml-auto h-5 w-1 rounded-full transition",
        active ? "bg-white/80" : "bg-transparent group-hover:bg-white/20",
      ].join(" ")}
    />
  </button>
);

/* -------------------------------------------------- */
/*                     Sidebar UI                     */
/* -------------------------------------------------- */

const Sidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { isSidebarOpen, isMobileSidebarOpen, setIsMobileSidebarOpen } = useLayout();
  const { playlists } = usePlaylist();
  const { isLoggedIn } = useAuth();
  

  const [openCreate, setOpenCreate] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("playlists"); // future-proof

  const compact = !isSidebarOpen;

  const isHome = pathname === "/" || pathname.startsWith("/album");
  const isSearch = pathname.startsWith("/search");
  const isExplore = pathname.startsWith("/explore") || pathname.startsWith("/genre");
  const isLibrary = pathname.startsWith("/library") || pathname.startsWith("/playlist");
  const isBlogs = pathname.startsWith("/blogs") || pathname.startsWith("/blogs");

  const handleCreatePlaylist = () => {
    if (!isLoggedIn) {
      navigate("/login", { replace: true });
      return;
    }
    setOpenCreate(true);
  };

  const primaryNav = useMemo(
    () => [
      { key: "home", label: "Home", to: "/", icon: assets.home_icon, active: isHome },
      { key: "search", label: "Search", to: "/search", icon: assets.search_icon, active: isSearch },
      { key: "explore", label: "Explore", to: "/explore", icon: assets.stack_icon, active: isExplore },
      { key: "library", label: "Library", to: "/library", icon: assets.stack_icon, active: isLibrary },
      { key: "blogs", label: "Blogs", to: "/blogs", icon: assets.stack_icon, active: isBlogs },
    ],
    [isHome, isSearch, isExplore, isLibrary, isBlogs]
  );

  const filteredPlaylists = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return playlists;
    return playlists.filter((p) => (p?.name || "").toLowerCase().includes(q));
  }, [playlists, query]);

  // "Pinned" playlists (unique UX): top 3 by name (stable) — later you can replace with real pinned flag
  const pinned = useMemo(() => {
    const list = [...playlists].sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));
    return list.slice(0, 3);
  }, [playlists]);

  const onAnyNav = () => setIsMobileSidebarOpen(false);

  const SidebarContent = ({ closeOnNav }) => (
    <div className="flex h-full min-h-0 flex-col">
      {/* Top quick nav */}
      <div className="px-2 pt-2">
        <div className="rounded-2xl border border-white/10 bg-white/5">
          <div className="flex flex-col gap-2 p-2">
            {primaryNav.map((item) => (
              <IconBtn
                key={item.key}
                label={item.label}
                active={item.active}
                compact={compact}
                onClick={() => {
                  navigate(item.to);
                  if (closeOnNav) closeOnNav();
                }}
              >
                <img className="h-4 w-4 opacity-90" src={item.icon} alt="" />
              </IconBtn>
            ))}
          </div>
        </div>
      </div>

      {/* Library Hub */}
      <div className="min-h-0 flex-1 px-2 pb-3">
        <div className="flex h-full min-h-0 flex-col rounded-2xl border border-white/10 bg-white/5">
          {/* Header */}
          <div className="sticky top-0 z-10 border-b border-white/10 bg-black/10 px-3 py-3 supports-[backdrop-filter]:backdrop-blur">
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/6">
                <img className="h-4 w-4 opacity-90" src={assets.stack_icon} alt="" />
              </div>

              {!compact && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-white">Your Library</p>
                  <p className="truncate text-[11px] text-white/55">
                    {playlists.length} {playlists.length === 1 ? "item" : "items"}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handleCreatePlaylist}
                className={[
                  "ml-auto inline-flex h-10 items-center justify-center rounded-xl",
                  "border border-white/15 bg-white/10 px-3",
                  "text-[13px] font-semibold text-white transition hover:bg-white/15",
                  "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/35",
                ].join(" ")}
                title="Create playlist"
                aria-label="Create playlist"
              >
                <span className="text-lg leading-none">+</span>
                {!compact && <span className="ml-2">New</span>}
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="min-h-0 flex-1 overflow-y-auto py-2">
            {playlists.length === 0 ? (
              <div className="p-3">
                <div className="rounded-2xl border border-white/12 bg-white/6 p-4">
                  <p className="text-[14px] font-semibold text-white">No playlists yet</p>
                  <p className="mt-1 text-[12px] text-white/65">
                    Create a playlist to start saving your favorite songs.
                  </p>
                  <button
                    onClick={handleCreatePlaylist}
                    className="mt-4 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-[13px] font-semibold text-white hover:bg-white/15"
                  >
                    Create Playlist
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* All playlists */}
                <SectionTitle compact={compact}>
                  All Playlists
                </SectionTitle>

                <div className="px-1 pb-2">
                  {(compact ? playlists : filteredPlaylists).map((p) => {
                    const active = pathname === `/playlist/${p.id}`;
                    return (
                      <PlaylistRow
                        key={p.id}
                        p={p}
                        compact={compact}
                        active={active}
                        onClick={() => {
                          navigate(`/playlist/${p.id}`);
                          if (closeOnNav) closeOnNav();
                        }}
                      />
                    );
                  })}

                  {!compact && query && filteredPlaylists.length === 0 && (
                    <div className="px-3 py-6 text-center text-[12px] text-white/60">
                      No playlists found for “{query}”
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP (lg+) : expanded vs compact (UX increased) */}
      <aside
        className={[
          "hidden lg:flex h-full flex-col text-white overflow-hidden",
          "transition-[width] duration-300 ease-[cubic-bezier(0.2,0,0,1)] will-change-[width]",
          isSidebarOpen ? "w-[270px]" : "w-0",
        ].join(" ")}
      >
        <div className="h-full min-h-0 overflow-hidden">
          <SidebarContent />
        </div>
      </aside>

      {/* MOBILE DRAWER (md and below) */}
      <div
        className={[
          "fixed inset-0 z-50 lg:hidden",
          isMobileSidebarOpen ? "pointer-events-auto" : "pointer-events-none",
        ].join(" ")}
        aria-hidden={!isMobileSidebarOpen}
      >
        {/* Backdrop */}
        <div
          className={[
            "absolute inset-0 bg-black/60 transition-opacity duration-300",
            isMobileSidebarOpen ? "opacity-100" : "opacity-0",
          ].join(" ")}
          onClick={() => setIsMobileSidebarOpen(false)}
        />

        {/* Drawer */}
        <aside
          className={[
            "absolute left-0 top-0 h-full w-80 max-w-[88vw]",
            "border-r border-white/10 bg-black text-white",
            "transition-transform duration-300 ease-out",
            isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full",
          ].join(" ")}
          style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div className="h-full min-h-0 overflow-y-auto">
            <SidebarContent closeOnNav={onAnyNav} />
          </div>
        </aside>
      </div>

      {/* Create Playlist modal */}
      <NewPlaylistModal open={openCreate} onClose={() => setOpenCreate(false)} />
    </>
  );
};

export default Sidebar;
