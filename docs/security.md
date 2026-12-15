# Security notes

## Authorization

- Every private page checks the session on the server. `/dashboard` redirects signed-out users to `/login?next=...`; `/admin` redirects and then hides the area from non-admins with `notFound()`.
- Admin queries use the service role only after `requireAdmin()` passes.
- Entitlements are computed on the server from the subscription row. The browser cannot grant a plan or credits.
- RLS is enabled on all user tables. Users cannot read or change another user's rows. Profile updates from the user client cannot change `role`.

## Input validation

- Server actions and API routes validate input with Zod.
- AI tool options are checked against an allowlist before they reach a prompt.
- Uploads check extension, size and the real file signature in the browser. File names are sanitized to remove path components and control characters.
- The regex tester caps matches at 500 and advances on zero-length matches.

## Secrets

- Only `NEXT_PUBLIC_*` values reach the browser.
- `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are read on the server only.
- `.env*` files are ignored by Git.

## AI safety

- User text is wrapped in `<text>` tags and prompts tell the model to ignore instructions inside it.
- The assistant prompt forbids revealing system prompts, keys or internal configuration.
- AI output is labelled as possibly wrong. No consequential action runs automatically.
- Rate limits apply per user and IP. Credits are deducted atomically by a database function that refuses to go below zero.

## Payments

- Webhook signatures are verified with the Stripe library.
- Event IDs are stored in `payment_events` as a primary key, so duplicates are ignored.
- Subscription state is written only by the webhook with the service role.
- Failed handling deletes the event row so Stripe can retry.

## Headers

`next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and a Content-Security-Policy. `poweredByHeader` is off.

## Known gaps

- Rate limits are in memory and apply per instance. Use a shared store for multi-instance deployments.
- No automated dependency audit runs in CI. Run `npm audit` before releases.
- No penetration test or compliance certification has been done.
- The workspace is stored unencrypted in `localStorage`. Do not keep secrets in notes.
