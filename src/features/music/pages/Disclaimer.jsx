import React from "react";
import { AlertTriangle, PlaySquare, ShieldCheck } from "lucide-react";

const Disclaimer = () => {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#0b0b10] via-[#0a0a0f] to-[#07070b] p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)]">
        <h1 className="text-3xl font-bold text-white mb-6">Disclaimer</h1>

        <div className="space-y-6 text-sm text-white/70">
          <p>
            All information and media on music4u.in are provided in good faith for
            entertainment purposes only.
          </p>

          <div className="flex gap-3">
            <PlaySquare className="h-5 w-5 text-white/80" />
            <p>
              We do not upload or host copyrighted content. All songs and videos
              are embedded using official YouTube iFrame players.
            </p>
          </div>

          <div className="flex gap-3">
            <ShieldCheck className="h-5 w-5 text-white/80" />
            <p>
              Ads displayed on embedded videos are controlled by YouTube and the
              copyright owners.
            </p>
          </div>

          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 text-white/80" />
            <p>
              music4u.in does not take responsibility for third-party content
              accuracy or copyright compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Disclaimer;
