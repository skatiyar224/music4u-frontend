import React from "react";
import { ShieldCheck, Database, Cookie, Globe, Mail } from "lucide-react";

const Block = ({ icon: Icon, title, children }) => (
  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
    <div className="flex items-start gap-3">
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

const Privacy = () => {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-[#0b0b10] via-[#0a0a0f] to-[#07070b] p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)]">
        <h1 className="text-3xl font-bold text-white mb-2">Privacy Policy</h1>
        <p className="text-white/60 mb-8">
          Last Updated: {new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </p>

        <div className="space-y-6">
          <Block icon={Database} title="Information Collection">
            <p>Users may optionally register or log in using name, email, or phone number.</p>
            <p>Personal data is used only for account access, support, and service improvement.</p>
            <p>We do not sell, rent, or misuse personal information.</p>
            <p>Non-personal data (IP, browser, device, pages visited) may be collected for analytics and security.</p>
          </Block>

          <Block icon={Cookie} title="Cookies & Advertising  ( will be availiable in future )">
            <p>music4u.in uses cookies to enhance user experience.</p>
            <p>Google uses DoubleClick cookies to show ads based on visits.</p>
            <p>Users may opt out via Google Ads Settings.</p>
          </Block>

          <Block icon={Globe} title="Third-Party Content">
            <p>YouTube embeds may collect data according to Google / YouTube policies.</p>
            <p>By using this site, you consent to this Privacy Policy.</p>
          </Block>

          <Block icon={Mail} title="Contact">
            <p>For privacy concerns, contact <strong>support@music4u.in</strong></p>
          </Block>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
