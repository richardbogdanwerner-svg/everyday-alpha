import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Documentation — setup, API and architecture",
  description:
    "EVERYDAY documentation: environment variables, database setup, AI and Stripe configuration, API contracts and architecture notes.",
  alternates: { canonical: "/docs" },
  openGraph: { title: "Documentation · EVERYDAY", description: "Setup and architecture for EVERYDAY.", url: "/docs" },
};

const SECTIONS = [
  { id: "start", label: "Quick start" },
  { id: "setup", label: "Full setup" },
  { id: "database", label: "Database" },
  { id: "ai", label: "AI" },
  { id: "billing", label: "Billing" },
  { id: "api", label: "API routes" },
  { id: "architecture", label: "Architecture" },
  { id: "limits", label: "Known limits" },
];

function Code({ children }: { children: string }) {
  return <pre className="mt-2 overflow-x-auto rounded-lg border border-border bg-muted/60 p-3 text-xs leading-relaxed"><code>{children}</code></pre>;
}

export default function DocsPage() {
  return (
    <div className="site-container grid gap-8 py-10 sm:py-14 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Documentation sections" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">On this page</p>
        <ul className="mt-3 space-y-1">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="min-w-0 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Documentation</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Run EVERYDAY yourself.</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          EVERYDAY runs without external services for browser tools. Accounts, AI, billing and admin features turn on when
          their environment variables are set. Missing services show a clear setup notice; they never pretend to work.
        </p>

        <section id="start" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">Quick start</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">You need Node.js 20 or newer.</p>
          <Code>{`npm install
cp .env.example .env.local
npm run dev`}</Code>
          <p className="mt-2 text-sm text-muted-foreground">
            Open <span className="font-mono text-xs">http://localhost:3000</span>. Every browser tool works with no keys.
          </p>
        </section>

        <section id="setup" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">Full setup</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Create a Supabase project and copy the project URL and anon key.</li>
            <li>Run <span className="font-mono text-xs">supabase/migrations/0001_init.sql</span>, then <span className="font-mono text-xs">supabase/seed.sql</span>, in the SQL editor.</li>
            <li>Add the service role key on the server only. Never expose it to the browser.</li>
            <li>Add an OpenAI API key to enable AI tools and the assistant.</li>
            <li>Add Stripe keys, price IDs and a webhook secret to enable paid plans.</li>
            <li>Set <span className="font-mono text-xs">ADMIN_EMAILS</span> to make your account an admin.</li>
          </ol>
          <Code>{`NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_EMAILS=you@example.com
OPENAI_API_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
STRIPE_PRICE_PRO_MONTHLY=price_...
STRIPE_PRICE_PRO_YEARLY=price_...
STRIPE_PRICE_BUSINESS_MONTHLY=price_...
STRIPE_PRICE_BUSINESS_YEARLY=price_...`}</Code>
          <p className="mt-2 text-sm text-muted-foreground">
            The full list is in <span className="font-mono text-xs">.env.example</span>. Secrets belong in your hosting
            provider&apos;s secret store, not in the repository.
          </p>
        </section>

        <section id="database" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">Database</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            One migration creates profiles, workspaces, members, tools, favorites, saved projects and files, notes, activity
            logs, subscriptions, payments, usage, credit ledger, AI conversations and messages, workflows, nodes,
            executions, notifications, audit logs, plans and payment events. Row-level security is enabled on every
            user-owned table. The migration also creates the <span className="font-mono text-xs">consume_ai_credits</span>{" "}
            function, which deducts credits atomically and writes a ledger row.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            A new sign-up creates a profile through a trigger on <span className="font-mono text-xs">auth.users</span>. Emails
            in <span className="font-mono text-xs">ADMIN_EMAILS</span> are promoted to the admin role at that moment. To
            promote an existing account, update <span className="font-mono text-xs">profiles.role</span> with the service role.
          </p>
        </section>

        <section id="ai" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">AI</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            AI calls run only on the server. The model is set by <span className="font-mono text-xs">OPENAI_MODEL</span> and can
            be pointed at a compatible base URL. Requests require a signed-in user, are rate limited, and cost credits
            based on total tokens (1 credit per 1,000 tokens, minimum 1). Inputs are wrapped as untrusted text and prompts
            tell the model to ignore instructions inside user content.
          </p>
        </section>

        <section id="billing" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">Billing</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Checkout and the customer portal are created on the server for the signed-in user. The Stripe webhook verifies
            the signature, stores each event ID once, and updates the subscription, payment records, profile plan and audit
            log. Duplicate events are ignored. Plan prices live in the <span className="font-mono text-xs">plans</span> table
            and can be edited in the admin area.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Point the webhook at <span className="font-mono text-xs">/api/stripe/webhook</span> and subscribe to{" "}
            <span className="font-mono text-xs">checkout.session.completed</span>,{" "}
            <span className="font-mono text-xs">customer.subscription.*</span> and{" "}
            <span className="font-mono text-xs">invoice.payment_failed</span>.
          </p>
        </section>

        <section id="api" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">API routes</h2>
          <ul className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
            <li><span className="font-mono text-xs">POST /api/ai/chat</span> — streamed assistant answer. Body: <span className="font-mono text-xs">{`{ messages }`}</span>.</li>
            <li><span className="font-mono text-xs">POST /api/ai/tool</span> — one AI utility run. Body: <span className="font-mono text-xs">{`{ tool, input, options }`}</span>.</li>
            <li><span className="font-mono text-xs">POST /api/billing/checkout</span> — Body: <span className="font-mono text-xs">{`{ plan, interval }`}</span>, returns <span className="font-mono text-xs">{`{ url }`}</span>.</li>
            <li><span className="font-mono text-xs">POST /api/billing/portal</span> — returns a Stripe portal URL.</li>
            <li><span className="font-mono text-xs">POST /api/stripe/webhook</span> — Stripe only. Requires a valid signature.</li>
            <li><span className="font-mono text-xs">GET /api/health</span> — configuration and service status. No secrets.</li>
          </ul>
        </section>

        <section id="architecture" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">Architecture</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Tool logic lives in <span className="font-mono text-xs">src/modules/*</span> as pure functions, separate from
            React. The catalog in <span className="font-mono text-xs">src/modules/catalog.ts</span> is the single source for
            routes, search, sitemap and SEO. Tool panels load on demand. Server actions handle auth and settings; API
            routes handle AI and billing. Entitlements are computed in one place,{" "}
            <span className="font-mono text-xs">src/lib/subscriptions/entitlements.ts</span>.
          </p>
        </section>

        <section id="limits" className="mt-10 scroll-mt-24">
          <h2 className="text-xl font-semibold">Known limits</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>The workspace is stored in the browser. Cloud sync of notes and favorites is not built yet.</li>
            <li>The workflow builder and workflow automation are not built yet. The tables exist.</li>
            <li>Media (audio and video) tools, OCR and document text extraction are not built yet.</li>
            <li>Rate limits are in memory, so they apply per server instance. Use a shared store for multiple instances.</li>
            <li>Email delivery depends on your Supabase email settings.</li>
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            Need help? Write to <a className="text-primary underline" href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a> or{" "}
            <Link href="/contact" className="text-primary underline">contact us</Link>.
          </p>
        </section>
      </article>
    </div>
  );
}
