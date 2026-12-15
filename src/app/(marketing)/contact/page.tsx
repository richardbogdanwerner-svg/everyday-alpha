import type { Metadata } from "next";
import { Mail, ShieldCheck, Timer } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact EVERYDAY",
  description: "Contact the EVERYDAY team about support, billing, teams or enterprise plans.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact · EVERYDAY", description: "Reach the EVERYDAY team.", url: "/contact" },
};

const SUBJECTS = [
  { label: "Product support", subject: "EVERYDAY support request" },
  { label: "Billing question", subject: "EVERYDAY billing question" },
  { label: "Business or team plan", subject: "EVERYDAY Business inquiry" },
  { label: "Enterprise plan", subject: "EVERYDAY Enterprise inquiry" },
  { label: "Security report", subject: "EVERYDAY security report" },
];

export default function ContactPage() {
  return (
    <div className="site-container max-w-3xl py-10 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Contact</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">We read every message.</h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        Email is the fastest way to reach us. Pick a topic and your mail app opens with the subject filled in.
      </p>

      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <Mail aria-hidden="true" className="size-5 text-primary" />
          <a href={`mailto:${siteConfig.supportEmail}`} className="text-lg font-semibold underline-offset-4 hover:underline">
            {siteConfig.supportEmail}
          </a>
        </div>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {SUBJECTS.map((item) => (
            <li key={item.subject}>
              <a
                href={`mailto:${siteConfig.supportEmail}?subject=${encodeURIComponent(item.subject)}`}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
              >
                <span>{item.label}</span>
                <span className="text-xs text-muted-foreground">Email</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          Do not send passwords, API keys or private documents by email. For account deletion, use Settings → Danger zone
          after signing in.
        </p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5">
          <Timer aria-hidden="true" className="mt-0.5 size-5 text-primary" />
          <div>
            <h2 className="text-sm font-semibold">Response time</h2>
            <p className="mt-1 text-sm text-muted-foreground">We aim to answer within two business days.</p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 text-primary" />
          <div>
            <h2 className="text-sm font-semibold">Security reports</h2>
            <p className="mt-1 text-sm text-muted-foreground">Tell us what you found and how to reproduce it. Please do not access other users&apos; data.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
