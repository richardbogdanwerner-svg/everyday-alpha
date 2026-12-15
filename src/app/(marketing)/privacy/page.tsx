import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How EVERYDAY handles your data: browser tools, accounts, AI requests, payments, retention and your controls.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "December 15, 2026";

export default function PrivacyPage() {
  return (
    <div className="site-container max-w-3xl py-10 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Legal</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {UPDATED}. This is a plain-language template, not legal advice.</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">1. What this policy covers</h2>
          <p className="mt-2">
            This policy explains what data EVERYDAY collects, why it is needed and what you can do about it. The site is
            operated by the EVERYDAY team. Contact us at{" "}
            <a className="text-primary underline" href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">2. Browser tools</h2>
          <p className="mt-2">
            Most tools run completely in your browser. Files you select for PDF, image or text tools are processed on your
            device and are not sent to our servers. Your workspace (favorites, notes, tasks and saved outputs) is stored in
            your browser&apos;s local storage. You can export or clear it from the dashboard.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">3. Account data</h2>
          <p className="mt-2">
            If you create an account, we store your email address, an optional display name, your plan and your AI credit
            balance. Authentication is provided by Supabase. We do not store passwords ourselves.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">4. AI features</h2>
          <p className="mt-2">
            When you use an AI tool or the assistant, the text you submit is sent to our server and then to the AI provider
            configured for this deployment (OpenAI by default). We record token usage and credit changes. Do not submit
            passwords, private keys, health records or other sensitive data you would not share with a third-party AI
            provider.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">5. Payments</h2>
          <p className="mt-2">
            Payments are processed by Stripe. We receive identifiers and status information for your subscription and
            invoices. We do not receive or store full card numbers.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">6. Logs and security</h2>
          <p className="mt-2">
            We keep activity and audit records for account changes, admin actions and billing events. These records help us
            secure the service and resolve disputes. We do not sell personal data.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">7. Retention</h2>
          <p className="mt-2">
            Account records stay while your account exists. When you delete your account, we remove your profile and related
            user data, except records we must keep for legal, tax or fraud-prevention reasons. Browser workspace data stays
            on your device until you clear it.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">8. Your controls</h2>
          <p className="mt-2">
            You can export or clear your browser workspace from the dashboard, and delete your account in Settings. For
            access requests or questions, email us. Depending on where you live, you may have additional rights under local
            law.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">9. Cookies</h2>
          <p className="mt-2">
            We use cookies only to keep you signed in and to remember your theme. We do not use advertising cookies.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">10. Changes</h2>
          <p className="mt-2">
            We may update this policy. The date at the top shows the latest version. Significant changes will be announced in
            the product.
          </p>
        </section>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        See also the <Link href="/terms" className="text-primary underline">terms of service</Link>.
      </p>
    </div>
  );
}
