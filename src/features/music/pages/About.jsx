import React from "react";
import {
  Info,
  TrendingUp,
  PlaySquare,
  ShieldCheck,
  Smartphone,
  Copyright,
  Mail,
  ArrowRight,
} from "lucide-react";

const FeatureCard = ({ icon: Icon, title, desc }) => (
  <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5 transition hover:bg-white/[0.06]">
    <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100 bg-[radial-gradient(600px_220px_at_20%_0%,rgba(255,255,255,0.12),transparent_55%)]" />
    <div className="relative flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
        <Icon className="h-5 w-5 text-white/85" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="mt-1 text-sm text-white/65">{desc}</p>
      </div>
    </div>
  </div>
);

const About = () => {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
      {/* Page shell */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#0b0b10] via-[#0a0a0f] to-[#07070b] shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)]">
        {/* cinematic layers */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/15" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_400px_at_10%_-10%,rgba(99,102,241,0.12),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(800px_380px_at_90%_20%,rgba(52,211,153,0.10),transparent_60%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />

        <div className="relative px-6 py-8 sm:px-10 sm:py-12">
          {/* Header */}
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/75">
                <Info className="h-4 w-4" />
                About music4u.in
              </div>

              <h1 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white">
                Discover music. Stream responsibly.
              </h1>

              <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/65">
                Welcome to music4u.in, your one-stop destination for discovering and
                enjoying the latest and trending music online.
              </p>
            </div>

            {/* CTA (optional) */}
            <div className="flex flex-wrap gap-2">
              <a
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white/85 transition hover:bg-white/[0.10] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
              >
                Explore Music
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.02] px-4 py-2 text-sm font-semibold text-white/75 transition hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
              >
                Contact
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Main content */}
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            {/* Left: Narrative */}
            <div className="space-y-5 text-sm sm:text-base leading-relaxed text-white/80">
              <p>
                music4u.in is a music discovery platform where users can listen to
                songs and watch music videos through official{" "}
                <span className="font-semibold text-white">YouTube iFrame embeds</span>.
                We do not host, upload, or store any audio or video files on our servers.
              </p>

              <p>
                All media content is streamed directly from publicly available platforms
                in accordance with their respective terms and policies.
              </p>

              <p>
                Our goal is to provide music lovers with an easy, clean, and user-friendly
                way to explore songs across different languages, artists, and genres.
              </p>

              {/* Legal block */}
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
                    <Copyright className="h-5 w-5 text-white/85" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-semibold text-white">
                      Copyright & Ownership
                    </p>
                    <p className="mt-1 text-sm sm:text-base text-white/70">
                      All copyrights, trademarks, and content rights belong to their respective
                      owners. music4u.in acts only as an aggregator and discovery platform.
                    </p>
                    <p className="mt-3 text-sm sm:text-base text-white/70">
                      If you are a copyright owner and have any concerns, please feel free
                      to contact us. We respect intellectual property rights and respond
                      promptly to valid requests.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Why section cards */}
            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-semibold text-white">
                Why music4u.in?
              </h2>

              <div className="grid gap-3">
                <FeatureCard
                  icon={TrendingUp}
                  title="Trending & Popular Music"
                  desc="Quick access to what’s currently hot across languages and genres."
                />
                <FeatureCard
                  icon={PlaySquare}
                  title="Official YouTube Player"
                  desc="Content is played via official YouTube iFrame embeds."
                />
                <FeatureCard
                  icon={ShieldCheck}
                  title="Respect for Copyright"
                  desc="No hosting, no uploads, and no illegal downloads."
                />
                <FeatureCard
                  icon={Smartphone}
                  title="Fast & Mobile-Friendly"
                  desc="Designed for smooth browsing and playback on any device."
                />
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-white/70">
                  For any concerns or takedown requests, reach us via the contact page.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom divider */}
          <div className="mt-10 h-px w-full bg-white/10" />

          {/* Footer row inside page */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/50">
              music4u.in — Music discovery platform using official embedded sources.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="/privacy"
                className="text-xs font-semibold text-white/60 hover:text-white/85 transition"
              >
                Privacy
              </a>
              <span className="text-white/20">•</span>
              <a
                href="/terms"
                className="text-xs font-semibold text-white/60 hover:text-white/85 transition"
              >
                Terms
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
