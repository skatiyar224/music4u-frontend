import React from "react";
import { FileText, ShieldAlert, Megaphone, RefreshCcw, Mail } from "lucide-react";

const Section = ({ icon: Icon, title, children }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
        <Icon className="h-5 w-5 text-white/85" />
      </span>
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <div className="mt-2 text-sm text-white/70 space-y-2">{children}</div>
      </div>
    </div>
  </div>
);

const Terms = () => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#0b0b10] via-[#0a0a0f] to-[#07070b] p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)]">
        <h1 className="text-3xl font-bold text-white mb-6">Terms & Conditions</h1>
        <p className="text-white/65 mb-8">
          By accessing music4u.in, you agree to the following terms and conditions.
        </p>
        <p className="text-white/60 mb-8">
          Last Updated: {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </p>

        <div className="space-y-6">
          <Section icon={ShieldAlert} title="Website Usage">
            <p>Users must not attempt to download, copy, or redistribute embedded content.</p>
            <p>Automated scraping, misuse, or illegal activities are strictly prohibited.</p>
          </Section>

          <Section icon={FileText} title="Copyright Notice">
            <p>All trademarks, logos, songs, and videos belong to their respective owners.</p>
            <p>music4u.in acts only as a content discovery and aggregation platform.</p>
          </Section>

          <Section icon={Megaphone} title="Advertisements">
            <p>Advertisements may be displayed via Google AdSense or third-party networks.</p>
            <p>We do not control the content or nature of third-party advertisements.</p>
          </Section>

          <Section icon={RefreshCcw} title="Policy Updates">
            <p>We reserve the right to update these terms at any time without prior notice.</p>
          </Section>

          <Section icon={Mail} title="Contact">
            <p>For any questions, contact us at <strong>support@music4u.in</strong></p>
          </Section>
        </div>
      </div>
    </div>
  );
};

export default Terms;
