import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for using EVERYDAY: accounts, acceptable use, plans and credits, AI results, availability and termination.",
  alternates: { canonical: "/terms" },
};

const UPDATED = "December 15, 2026";

export default function TermsPage() {
  return (
    <div className="site-container max-w-3xl py-10 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Legal</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Terms of service</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: {UPDATED}. This is a plain-language template, not legal advice.</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">1. Agreement</h2>
          <p className="mt-2">
            By using EVERYDAY you agree to these terms. If you use the service for an organization, you confirm that you can
            accept these terms for that organization.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">2. Accounts</h2>
          <p className="mt-2">
            You must provide a valid email address and keep your password safe. You are responsible for activity on your
            account. Tell us promptly if you think your account is compromised. You must be old enough to consent to data
            processing in your country.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">3. Acceptable use</h2>
          <p className="mt-2">Do not use EVERYDAY to:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>break the law or infringe the rights of others;</li>
            <li>upload malware or try to bypass security controls;</li>
            <li>attack, overload or probe the service or other users&apos; data;</li>
            <li>resell the service without a written agreement;</li>
            <li>use AI features to create harmful or deceptive content.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">4. Plans, credits and payments</h2>
          <p className="mt-2">
            Free plans include limited AI credits and limits. Paid plans renew automatically until cancelled. Prices and
            limits are shown in the product and can change with notice. AI credits reset each billing month and have no cash
            value. You can cancel from the billing page; access continues until the end of the paid period.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">5. AI results</h2>
          <p className="mt-2">
            AI output can be wrong, incomplete or outdated. It is not professional advice. Check important facts before you
            rely on a result, especially for medical, legal, financial or safety matters.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">6. Your content</h2>
          <p className="mt-2">
            You keep ownership of the content you submit. You grant us the limited permission needed to process it and
            provide the service. Browser tool content stays on your device.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">7. Availability</h2>
          <p className="mt-2">
            We work to keep the service available, but it is provided &quot;as is&quot; without a guarantee of uptime. We may
            change or remove features. Planned maintenance is announced when possible.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">8. Termination</h2>
          <p className="mt-2">
            You can stop using the service and delete your account at any time. We may suspend accounts that break these
            terms or create a security risk.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">9. Liability</h2>
          <p className="mt-2">
            To the extent the law allows, we are not liable for indirect or consequential losses, or for losses caused by
            reliance on AI output. Nothing in these terms limits rights that cannot be limited by law.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">10. Contact</h2>
          <p className="mt-2">
            Questions about these terms? Email{" "}
            <a className="text-primary underline" href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.
          </p>
        </section>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        See also the <Link href="/privacy" className="text-primary underline">privacy policy</Link>.
      </p>
    </div>
  );
}
