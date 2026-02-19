import React from "react";
import { useNavigate } from "react-router-dom";
import { Instagram, Facebook } from "lucide-react";

const footerLinks = [
  { label: "About", path: "/about" },
  { label: "Contact", path: "/contact" },
  { label: "Disclaimer", path: "/disclaimer" },
  { label: "Privacy Policy", path: "/privacy" },
  { label: "Terms & Conditions", path: "/terms" },
  { label: "Copyright / DMCA", path: "/copyright" },
];

const SiteFooter = () => {
  const navigate = useNavigate();

  return (
    <footer className="relative border-t border-white/20 bg-white/8 backdrop-blur-2xl">
      {/* cinematic overlays */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/45" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/14 via-white/6 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
      <div className="pointer-events-none absolute -left-24 top-0 h-full w-60 rotate-12 bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute inset-0 shadow-[0_-18px_40px_rgba(0,0,0,0.22)]" />

      {/* ================= DESKTOP FOOTER ================= */}
      <div className="mx-auto hidden max-w-7xl flex-col gap-6 px-4 py-6 md:flex md:flex-row md:items-center md:justify-between">
        {/* Left */}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">music4u.in</p>
          <p className="mt-1 max-w-xs text-xs text-white/70">
            Music4u is a reliable English and Hindi video songs platform offering HD music videos, trending songs, and smooth streaming across devices.
          </p>
        </div>

        {/* Middle links */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-white/70">
          {footerLinks.map(({ label, path }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="rounded-full px-3 py-1.5 transition hover:bg-white/10 hover:text-white"
            >
              {label}
            </button>
          ))}
        </div>

        {/* Right : copyright + colorful icons */}
        <div className="flex items-center gap-3 text-[11px] text-white/55">
          <span>© {new Date().getFullYear()} music4u.in</span>

          {/* Instagram */}
          <a
            href="https://www.instagram.com/music4u.i/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="
              rounded-full p-1.5
              text-pink-500
              hover:bg-white/10
              hover:text-pink-400
              transition
            "
          >
            <Instagram size={16} />
          </a>

          {/* Facebook */}
          <a
            href="https://www.facebook.com/music4u.in"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="
              rounded-full p-1.5
              text-[#1877F2]
              hover:bg-white/10
              hover:text-[#3b82f6]
              transition
            "
          >
            <Facebook size={16} />
          </a>
        </div>
      </div>

      {/* ================= MOBILE FOOTER ================= */}
      <div className="md:hidden px-4 py-4">
        {/* Brand */}
        <div className="text-center">
          <p className="text-sm font-semibold text-white">music4u.in</p>
          <p className="mt-1 text-[11px] text-white/65">
            Discover music you love
          </p>
        </div>

        {/* Social icons (mobile – colorful) */}
        <div className="mt-3 flex justify-center gap-4">
          {/* Instagram */}
          <a
            href="https://www.instagram.com/music4u.i/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="
              rounded-full border border-white/15 bg-white/6 p-2
              text-pink-500
              hover:bg-white/10 hover:text-pink-400
              active:scale-95 transition
            "
          >
            <Instagram size={18} />
          </a>

          {/* Facebook */}
          <a
            href="https://www.facebook.com/music4u.in"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="
              rounded-full border border-white/15 bg-white/6 p-2
              text-[#1877F2]
              hover:bg-white/10 hover:text-[#3b82f6]
              active:scale-95 transition
            "
          >
            <Facebook size={18} />
          </a>
        </div>

        {/* Links grid */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {footerLinks.map(({ label, path }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className="
                rounded-xl border border-white/15 bg-white/6
                px-3 py-2 text-[12px] text-white/80
                hover:bg-white/10 hover:text-white
                active:scale-[0.97]
              "
            >
              {label}
            </button>
          ))}
        </div>

        {/* Copyright */}
        <div className="mt-4 text-center text-[10px] text-white/50">
          © {new Date().getFullYear()} music4u.in
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
