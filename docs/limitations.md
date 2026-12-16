# Known limitations

These are real gaps in this version. They are listed so nobody assumes more than the code does.

## Tools

- **60 of the 100 listed tools are implemented.** The rest are not listed in the catalog, so there are no dead links.
- Not built: PDF split into separate files, PDF compress, PDF to image, OCR, document text extraction, file format conversion, batch processing, markdown editor, grammar assistant, image metadata, screenshot beautifier, cropper, background remover, habit tracker, daily planner, calendar, countdown, time zone converter, meeting planner, geometry calculator, temperature converter (covered by the unit converter), currency converter (needs a rates service), JSON validator (covered by the formatter), six AI tools, expense/budget/subscription trackers, audio recording, video editing, bookmark manager, clipboard utility, knowledge base, uptime checker, QR scanner.
- Premium tools are free to use during the alpha; plan-based limits for them are not enforced yet.
- The scientific calculator supports single-argument functions only.

## Apps

- The desktop app (Electron) starts the Next.js server on a free `127.0.0.1` port inside the app window. It is not code-signed: Windows SmartScreen and macOS Gatekeeper warn on first launch. There is no auto-update.
- The Windows, macOS and Linux packages are built by GitHub Actions (`.github/workflows/apps.yml`). The builds passed, but nobody opened these apps on a real Windows PC or Mac yet. On Linux the unpacked app was started and its local server answered.
- The downloaded desktop app has no server keys. Accounts, AI and billing show a setup notice until `NEXT_PUBLIC_SUPABASE_URL`, `OPENAI_API_KEY`, Stripe keys and the other variables are set in the environment before the app starts.
- The Android and iOS apps are offline builds of the home page, the tool list and the 56 browser tools. The 4 AI tools show a notice. There are no accounts, dashboard, billing or admin pages in the phone app.
- The Android package is a debug build (debug key, not a Play Store release). It is built by GitHub Actions; it was not run on a physical phone yet. Its package name, version and signature were checked on this build machine.
- The iOS project is generated but was not compiled or signed here. An iPhone build needs a Mac with Xcode and an Apple account.
- Phone data (favorites, notes, tasks, saved results) stays in the app's local storage. It does not sync with the desktop app or the website.
- Screen Recorder in the desktop app captures the primary screen; picking a specific window or screen is not implemented.
- The AI tools run only on the online site, and only when the site owner adds an AI key, a database and Stripe keys. Without those, the AI pages and payments show a setup notice instead of failing silently. The free-plan credit limit is checked on the server, and PDF tools refuse a file over 25 MB before they read it.

## Workspace

- Notes, favorites, tasks and saved results live in `localStorage`. They do not sync across devices or browsers.
- The database tables for notes, favorites and files exist for a future sync milestone.

## Workflows

- The workflow builder, node editor and execution engine are not built. The tables exist.
- No background job runner is included.

## AI

- One model per deployment (`OPENAI_MODEL`). Users cannot choose a model.
- Assistant history is stored in the browser, not in `ai_conversations`.
- Credits are charged after a streamed answer finishes, based on reported usage or an estimate.
- The assistant charges credits only when `SUPABASE_SERVICE_ROLE_KEY` is set. Without it the AI tool route refuses to run, but the assistant still answers.

## Billing

- Cloud storage, batch processing, workflow runs, team members and API access are plan limits for features that are not built yet. The pricing page marks those rows as planned.
- Stripe is the only payment provider. The "regional gateway abstraction" is not implemented.
- Enterprise plans are contact-sales only.
- Plan prices shown on the site come from the database, but Stripe charges the price IDs in the environment. Keep them in sync.

## Operations

- Rate limiting is in memory.
- No email templates are included; Supabase sends auth emails.
- No analytics, error tracking or uptime monitoring is wired in.
- Tests are unit tests only. There are no integration, RLS or end-to-end tests in this repository.
- Supabase, OpenAI and Stripe flows were not run against live services here.
