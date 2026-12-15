# Deployment guide

## 1. Prepare

```bash
npm install
npm run typecheck
npm run lint
npm test
npm run build
```

All five commands must pass before you deploy.

## 2. Publish the repository on GitHub

1. Create an empty repository on GitHub. Do not add a README or a `.gitignore`.
2. Add the remote and push:

   ```bash
   git remote add origin https://github.com/<your-account>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```

3. Open the **Actions** tab and confirm the `CI` workflow passes.

Check these before you push:

- `git status` shows no `.env`, `.env.local` or key files.
- Only placeholder values are in `.env.example`.
- `LICENSE` and `.github/workflows/ci.yml` are tracked.

Never commit real keys. If you commit one by accident, rotate it in the provider dashboard first, then remove it from history.

## 3. Supabase

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/migrations/0001_init.sql`.
3. Run `supabase/seed.sql` (or `npm run seed` to regenerate it from the catalog).
4. In **Authentication → URL configuration**, set the site URL to your production domain and add `https://your-domain.com/auth/callback` as a redirect URL.
5. Copy **Project URL**, **anon key** and **service role key** from **Project Settings → API**.

Email verification and password reset depend on Supabase email settings. Configure a custom SMTP provider for production volume.

## 4. Stripe

1. Create products and recurring prices for Pro and Business, monthly and yearly.
2. Copy the four price IDs into `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_YEARLY`, `STRIPE_PRICE_BUSINESS_MONTHLY`, `STRIPE_PRICE_BUSINESS_YEARLY`.
3. Add the webhook endpoint `https://your-domain.com/api/stripe/webhook`.
4. Subscribe it to `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid` and `invoice.payment_failed`.
5. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`.

Changing prices in the admin area updates what the site displays. It does not change what Stripe charges until you create matching Stripe prices and update the price ID variables.

## 5. Environment variables

Set these in your hosting provider's secret store (Vercel → Project → Settings → Environment Variables):

```
NEXT_PUBLIC_SITE_URL=https://your-domain.com
NEXT_PUBLIC_SUPPORT_EMAIL=support@your-domain.com
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_EMAILS=you@your-domain.com
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4o-mini
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
STRIPE_PRICE_PRO_MONTHLY=...
STRIPE_PRICE_PRO_YEARLY=...
STRIPE_PRICE_BUSINESS_MONTHLY=...
STRIPE_PRICE_BUSINESS_YEARLY=...
```

Never commit real values. Only `NEXT_PUBLIC_*` variables reach the browser.

If `NEXT_PUBLIC_SITE_URL` is missing, the app uses the Vercel production domain (`VERCEL_PROJECT_PRODUCTION_URL`, then `VERCEL_URL`). Without either, it falls back to `http://localhost:3000`, which produces wrong canonical links on a live site.

## 6. Local preview behind a proxy

If you open the dev server through another hostname (for example a cloud preview URL), add that hostname to `ALLOWED_DEV_ORIGINS` (comma-separated) before `npm run dev`. Next.js blocks cross-origin dev resources by default, and the page will not hydrate without it.

```bash
ALLOWED_DEV_ORIGINS=my-preview.example.com npm run dev
```

This variable only affects development.

## 7. Deploy to Vercel

1. Import the repository.
2. Framework preset: Next.js. Build command `npm run build`.
3. Add the environment variables for Production and Preview.
4. Deploy, then open `/api/health` to confirm which services are configured.

## 8. First checks after deploy

1. Open a browser tool and run it (no sign-in).
2. Create an account and verify the email.
3. Sign in, open the dashboard, save a note and a tool result.
4. Run one AI tool and confirm the credit count drops.
5. Buy a test plan with a Stripe test card, then check the subscription row and the audit log.
6. Send a duplicate webhook with `stripe events resend` and confirm it is ignored.
7. Sign in with `ADMIN_EMAILS` and open `/admin`.
8. Delete a test account from Settings and confirm the profile is gone.

## 9. Rollback

Deploy the previous build from Vercel. Database migrations are additive in this version; keep a backup before running new migrations.
