import React from "react";
import {
  Copyright as CopyrightIcon,
  ShieldCheck,
  FileText,
  ExternalLink,
  Mail,
} from "lucide-react";

const Section = ({ icon: Icon, title, children }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
    <div className="flex gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
        <Icon className="h-5 w-5 text-white/85" />
      </span>
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <div className="mt-2 text-sm text-white/70 space-y-2">{children}</div>
      </div>
    </div>
  </div>
);

const Copyright = () => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#0b0b10] via-[#0a0a0f] to-[#07070b] p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)]">
        <h1 className="text-3xl font-bold text-white mb-2">
          Copyright & DMCA Policy
        </h1>
        <p className="text-white/60 mb-8">
          Last Updated: {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </p>

        <div className="space-y-6">
          <Section icon={FileText} title="Content Source & Usage">
            <p>music4u.in does not host any audio or video files.</p>
            <p>All content is embedded using official YouTube iFrame players.</p>
          </Section>

          <Section icon={ShieldCheck} title="No Copyright Infringement Intended">
            <p>We do not claim ownership of any embedded content.</p>
            <p>All rights belong to original copyright holders.</p>
          </Section>

          <Section icon={ExternalLink} title="Advertisements & Monetization">
            <p>Ads are controlled entirely by YouTube and content owners.</p>
            <p>music4u.in does not interfere with YouTube ads.</p>
          </Section>

          <Section icon={Mail} title="DMCA Removal Request">
            <p>Please email the following to <strong>support@music4u.in</strong>:</p>
            <ul className="list-disc pl-5">
              <li>Your contact information</li>
              <li>Proof of ownership</li>
              <li>music4u.in page URL</li>
              <li>YouTube video URL</li>
            </ul>
          </Section>

          <p className="text-xs text-white/50 pt-6">
            © music4u.in. All Rights Reserved
          </p>
        </div>
      </div>
    </div>
  );
};

export default Copyright;
