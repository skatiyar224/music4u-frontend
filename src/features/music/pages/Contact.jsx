import React from "react";
import {
  Mail,
  Globe,
  MessageSquare,
  ShieldCheck,
  FileText,
  User,
  Link as LinkIcon,
} from "lucide-react";

const InfoCard = ({ icon: Icon, title, children }) => (
  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5 transition hover:bg-white/[0.06]">
    <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100 bg-[radial-gradient(600px_220px_at_20%_0%,rgba(255,255,255,0.12),transparent_55%)]" />
    <div className="relative flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
        <Icon className="h-5 w-5 text-white/85" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">{title}</p>
        <div className="mt-1 text-sm text-white/65">{children}</div>
      </div>
    </div>
  </div>
);

const Contact = () => {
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
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/75">
              <MessageSquare className="h-4 w-4" />
              Contact music4u.in
            </div>

            <h1 className="mt-4 text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white">
              Contact Us
            </h1>

            <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/65">
              We’re always happy to hear from you. If you have any questions,
              feedback, copyright concerns, or support-related queries, feel free
              to reach out using the details below.
            </p>
          </div>

          {/* Main grid */}
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
            {/* Left: Contact details */}
            <div className="space-y-4">
              <InfoCard icon={Mail} title="Email Support">
                <a
                  href="mailto:support@music4u.in"
                  className="font-semibold text-white/85 hover:text-white transition"
                >
                  support@music4u.in
                </a>
              </InfoCard>

              <InfoCard icon={Globe} title="Official Website">
                <a
                  href="https://music4u.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white/85 hover:text-white transition"
                >
                  https://music4u.in
                </a>
              </InfoCard>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
                    <ShieldCheck className="h-5 w-5 text-white/85" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-semibold text-white">
                      We Respect Intellectual Property
                    </p>
                    <p className="mt-1 text-sm sm:text-base text-white/70">
                      music4u.in respects intellectual property rights and responds
                      promptly to valid copyright or DMCA-related requests.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Copyright / DMCA info */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05]">
                    <FileText className="h-5 w-5 text-white/85" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-semibold text-white">
                      Copyright / DMCA Requests
                    </p>
                    <p className="mt-1 text-sm sm:text-base text-white/70">
                      For copyright or DMCA-related requests, please include the
                      following information in your message:
                    </p>

                    <ul className="mt-3 space-y-2 text-sm sm:text-base text-white/65">
                      <li className="flex items-start gap-2">
                        <User className="mt-0.5 h-4 w-4 shrink-0 text-white/60" />
                        <span>Your name and contact details</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-white/60" />
                        <span>Proof of ownership</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <LinkIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/60" />
                        <span>The exact page URL on music4u.in</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-white/70">
                  Please allow some time for our team to review and respond to
                  your request. We aim to handle all valid inquiries as quickly
                  as possible.
                </p>
              </div>
            </div>
          </div>

          {/* Bottom divider */}
          <div className="mt-10 h-px w-full bg-white/10" />

          {/* Footer row */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/50">
              music4u.in — For support, feedback, and copyright concerns.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="/about"
                className="text-xs font-semibold text-white/60 hover:text-white/85 transition"
              >
                About
              </a>
              <span className="text-white/20">•</span>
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

export default Contact;
