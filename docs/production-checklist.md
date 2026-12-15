# Production readiness checklist

## Code quality

- [x] Strict TypeScript passes (`npm run typecheck`)
- [x] ESLint passes (`npm run lint`)
- [x] Unit tests pass (`npm test`, 122 tests)
- [x] Production build passes (`npm run build`)
- [ ] Integration tests for Supabase, Stripe and OpenAI
- [ ] End-to-end tests in a browser
- [ ] Accessibility audit with a screen reader and axe

## Configuration

- [ ] Production domain in `NEXT_PUBLIC_SITE_URL`
- [ ] Support address in `NEXT_PUBLIC_SUPPORT_EMAIL`
- [ ] Supabase URL, anon key and service role key set
- [ ] Migration and seed applied to the production database
- [ ] Auth redirect URLs allow the production domain
- [ ] Custom SMTP configured for auth email
- [ ] `ADMIN_EMAILS` set to real admin addresses
- [ ] OpenAI key and model set
- [ ] Stripe keys, webhook secret and four price IDs set
- [ ] Webhook endpoint reachable and subscribed to all handled events

## Security

- [x] RLS enabled on user tables
- [x] Server-side auth and admin guards
- [x] Input validation with Zod
- [x] Webhook signature verification and idempotency
- [x] Security headers
- [ ] Shared rate-limit store for multiple instances
- [ ] `npm audit` reviewed
- [ ] Secret rotation plan
- [ ] Backup and restore tested

## Product

- [ ] Test sign-up, verification, login, reset and account deletion
- [ ] Test one browser tool per category
- [ ] Test AI credit deduction and the out-of-credits state
- [ ] Test checkout, portal, cancellation and a duplicate webhook
- [ ] Test the admin area with a non-admin account (must 404)
- [ ] Check the site on mobile, tablet and desktop
- [ ] Check light, dark and system themes
- [ ] Review privacy and terms with a qualified person

## Operations

- [ ] Error tracking connected
- [ ] Uptime monitoring on `/api/health`
- [ ] Database backups scheduled
- [ ] Log retention decided
- [ ] Support inbox monitored
