import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { TOOLS } from "@/modules/catalog";

export const metadata: Metadata = {
  title: "About EVERYDAY",
  description: "Why EVERYDAY exists, how it is built, and what it does with your data.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About · EVERYDAY", description: "One workspace for everyday digital tasks.", url: "/about" },
};

export default function AboutPage() {
  return (
    <div className="site-container max-w-3xl py-10 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">About</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Small tools should not be scattered.</h1>
      <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
        <p>
          EVERYDAY is one workspace for the small tasks that fill a day: counting words, merging PDFs, converting units,
          checking JSON, splitting a bill, writing a short email. Each task is small. Together they are a lot of tabs,
          sign-ups and ads.
        </p>
        <p>
          The goal is simple. Put these tools in one place, make them fast, and keep private files on your device. There
          are {TOOLS.length} working tools today. More are added in tested batches; a tool appears only when it works.
        </p>
        <p>
          The product is built with Next.js, TypeScript, Tailwind CSS and Supabase, with OpenAI for AI features and Stripe
          for payments. Server features check your session and your plan on the server. The frontend cannot grant itself
          credits or a paid plan.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">What we do not do</h2>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            <li>We do not sell your files or notes.</li>
            <li>We do not upload browser tool input.</li>
            <li>We do not claim certifications we do not hold.</li>
            <li>We do not hide which features need setup.</li>
          </ul>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Talk to us</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Questions, bugs or a plan for a team? Write to{" "}
            <a className="text-primary underline" href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Read the <Link href="/docs" className="text-primary underline">docs</Link> or{" "}
            <Link href="/tools" className="text-primary underline">browse the tools</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
