# Known limitations

These are real gaps in this version. They are listed so nobody assumes more than the code does.

## Tools

- **60 of the 100 listed tools are implemented.** The rest are not listed in the catalog, so there are no dead links.
- Not built: PDF split into separate files, PDF compress, PDF to image, OCR, document text extraction, file format conversion, batch processing, markdown editor, grammar assistant, image metadata, screenshot beautifier, cropper, background remover, habit tracker, daily planner, calendar, countdown, time zone converter, meeting planner, geometry calculator, temperature converter (covered by the unit converter), currency converter (needs a rates service), JSON validator (covered by the formatter), six AI tools, expense/budget/subscription trackers, audio recording, video editing, bookmark manager, clipboard utility, knowledge base, uptime checker, QR scanner.
- Premium tools are free to use during the alpha; plan-based limits for them are not enforced yet.
- The scientific calculator supports single-argument functions only.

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
