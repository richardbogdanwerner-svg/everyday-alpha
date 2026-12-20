# EVERYDAY

**Everything. Simplified.** A unified digital workspace with everyday tools, a personal workspace, an AI assistant and subscription infrastructure.

**Status: alpha (`v0.1.0-alpha.3`).** The tools work, but the app is not production-ready. Expect breaking changes and unfinished areas. Read [Honest status](#honest-status) before you use it.

![Status: alpha](https://img.shields.io/badge/status-alpha-orange)

![EVERYDAY home page](docs/screenshots/home.png)

60 everyday tools, one calm place. Merge a PDF, organize its pages, build an invoice, record your screen, clean a list, squash an image, format JSON, count words, build a QR code — then get back to your day. Most tools run on your device, so your files never leave it. No ads, no pop-ups, no sign-up wall in the way.

## Get the app (PC and phone)

EVERYDAY is a real app. It opens in its own window on a computer, and as a normal app icon on a phone. No browser tab, no address bar.

Download the files from the [Releases page](https://github.com/richardbogdanwerner-svg/everyday-alpha/releases/latest):

| Device | File to download | How to start |
| --- | --- | --- |
| Windows 10/11 (64-bit) | `everyday-0.1.0-alpha.3-windows-setup.exe` | Run the file to install the app. Use `everyday-0.1.0-alpha.3-windows-portable.exe` if you do not want to install it. |
| macOS 11 or newer | `everyday-0.1.0-alpha.3-mac-arm64.dmg` (Apple chip) or `...-mac-x64.dmg` (Intel) | Open the file, drag the app to **Applications**, then right-click the app and choose **Open**. |
| Linux | `everyday-0.1.0-alpha.2-linux-x86_64.AppImage` | Run `chmod +x` on the file, then run it. |
| Android 8 or newer | `everyday-0.1.0-alpha.3-android.apk` | Allow **Install unknown apps** for the browser or file manager, then install it. |
| iPhone / iPad | The Xcode project in `ios/` | Open it in Xcode on a Mac and build it with your Apple account. A ready-made file is not included. |

What each app has:

- **PC app (Windows, macOS, Linux)**: the full app in a desktop window. All 60 tools work offline. Accounts, AI tools and billing show a setup notice until you set the server keys (see [Enable server features](#enable-server-features)); for the desktop app, set those variables in your system environment before you start it or build it.
- **Android app**: the 56 browser tools work offline, on the phone, with no network. The 4 AI tools show a notice that they need the online version. There are no accounts, dashboard or billing in the phone app.
- **iPhone / iPad app**: the `ios/App` project has the same offline pages as Android. It was not compiled or signed in this repository, because that needs a Mac and an Apple account.

The installers are not code-signed yet. Windows SmartScreen may ask you to confirm (**More info → Run anyway**), and macOS asks you to right-click and choose **Open** the first time.

The app files come from `.github/workflows/apps.yml`. It builds the Windows, macOS and Linux packages and the Android package on GitHub, then adds them to the GitHub release for the tag. To start it again, push a version tag such as `v0.1.0-alpha.3`, or run the **Apps** workflow by hand from the Actions tab. To run that workflow with a personal token, the token needs the `workflow` scope.

The Windows, macOS, Linux and Android files in the `v0.1.0-alpha.3` release were built this way. Newer changes are on `main` and will be in the next release. The builds passed, but nobody started these apps on a real Windows PC, Mac or phone yet. The Linux app was unpacked and its local server answered on this build machine; the offline phone pages were opened in a desktop browser. The iPhone app still needs Xcode on a Mac and your Apple account.

### The browser version still works

The web version is still there for a quick look, and it installs as a Progressive Web App (PWA):

- Open the site in Chrome or Edge on a computer, or in Chrome or Safari on a phone.
- Windows or macOS: click the **Install** icon in the address bar, then **Install**. Phone: open the browser menu and choose **Add to Home screen**.
- For a public address, deploy the repository (see [docs/deployment.md](docs/deployment.md)). Vercel gives you a link like `everyday-alpha.vercel.app`.

## What works today

- **60 real tools** in 9 categories: PDF merge, PDF Page Organizer and image-to-PDF, text utilities, image tools, productivity, calculators, developer utilities, AI utilities, finance and personal tools. Each tool has real logic, validation, loading and error states.
- **6 premium tools**, free during the alpha: PDF Page Organizer, Invoice Generator, Signature Maker, Screen Recorder, Loan Calculator and Text to Speech.
- **Works on phone, tablet and desktop**: one responsive layout from 360 px to wide screens, with a slide-down menu on small screens.
- **Local-first workspace**: favorites, recent tools, notes, tasks and saved results in the browser.
- **Command palette** with ⌘K / Ctrl+K, fuzzy matching, search history and keyboard navigation.
- **Accounts** with Supabase: email/password sign-up, login, email verification, password reset, protected dashboard routes.
- **AI assistant and 4 AI tools** with server-side calls, streaming, rate limits, token accounting and credit deduction.
- **Subscriptions** with Stripe checkout, customer portal, signed webhooks, idempotent event storage and server-side entitlements.
- **Admin area**: overview, users, subscriptions, plans, tools and audit logs, all guarded on the server.
- **Marketing pages, docs, legal templates**, sitemap, robots and per-tool SEO with JSON-LD.
- **122 unit tests** for tool logic, entitlements, security helpers, prompts and search.

Not built yet: workflow builder, cloud sync of the workspace, audio recording, video editing, OCR and document text extraction. See [docs/limitations.md](docs/limitations.md).

## A look inside

| The tool directory | Word Counter, with live stats |
| --- | --- |
| ![Tool directory](docs/screenshots/tools.png) | ![Word Counter](docs/screenshots/word-counter.png) |

## Requirements

- Node.js 20 or newer (tested with Node 24)
- Optional: a Supabase project, an OpenAI API key and a Stripe account

## Install it as an app (no Node.js, no files)

EVERYDAY is a web app that installs like an app. You need one page open in a browser, then one click.

You need one of these addresses first:

- `http://localhost:3000` when you run the app on your own computer (see [Quick start](#quick-start)).
- Your public link, for example `https://everyday-alpha.vercel.app`, after you deploy (see [Publish to GitHub](#publish-to-github)).

The install option needs `localhost` or an `https://` address. A plain phone address like `http://192.168.1.20:3000` opens the app, but the browser does not offer the install step.

1. Open the app in Chrome or Edge on a computer, or in Chrome or Safari on a phone.
2. Windows or macOS: click the **Install** icon in the address bar, then **Install**. Phone: open the browser menu and choose **Add to Home screen**.
3. EVERYDAY opens in its own window, with an icon in the Start menu, the Dock or the home screen. It also opens when the network is down.

To get a public address for this, deploy the repository once:

1. Open https://vercel.com/new and sign in with GitHub.
2. Choose `everyday-alpha` and click **Deploy**. No settings to change. The free plan is enough.
3. Vercel gives you a link like `everyday-alpha.vercel.app`. Open it on any device and install it as above.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run build
npm start
```

Open http://localhost:3000. Every browser tool works with no keys. Missing integrations show a setup notice.

While you change code, run `npm run dev` instead of `npm run build` and `npm start`. If you open the dev server through another hostname, such as a preview link, also set the hostname in `ALLOWED_DEV_ORIGINS`. Without it Next.js blocks the page scripts and the buttons do not respond:

```bash
ALLOWED_DEV_ORIGINS=my-preview.example.com npm run dev
```

### Run it on Windows without a terminal

1. Download the repository as a ZIP: **Code → Download ZIP**, then extract it.
2. Install Node.js 20 or newer from https://nodejs.org.
3. Double-click `start.bat`.

The file installs the packages, builds the app, opens your browser at `http://localhost:3000` and keeps the server running. Close the window to stop it. The first run takes a few minutes; later runs are faster.

On Linux or macOS, run `./start.sh` instead.

### Use it on a phone or tablet (same Wi-Fi)

1. Start the app on your computer with `start.bat` or `start.sh`, and keep that window open.
2. Get your computer's local IP:
   - Windows: run `ipconfig` and read **IPv4 Address**.
   - Linux or macOS: `start.sh` prints the address for you, for example `http://192.168.1.20:3000`. You can also run `hostname -I`.
3. Open `http://<that-ip>:3000` in the phone browser. In the browser menu choose **Add to Home screen** for an icon.

Your computer must stay on. If Windows asks about the firewall, allow access on private networks.

This section is only for using the website on a phone without the app. For the real phone app, see [Get the app (PC and phone)](#get-the-app-pc-and-phone).

## Build the apps yourself

**Desktop app.** Run the app from source, or build the installer for the operating system you are on:

```bash
npm run desktop:start        # open the desktop window from source
npm run desktop:build        # build the app server into electron-app/runtime
npm run desktop:package      # build the installer into dist-app/
```

The Windows installer must be built on Windows, the macOS disk image on macOS, and the Linux file on Linux. GitHub Actions does all three for you.

**Android app.** You need JDK 21 and the Android SDK (platform 37).

```bash
npm run mobile:web           # build the offline phone pages into mobile/out
npx cap sync android         # copy the pages into android/
cd android && ./gradlew assembleDebug
```

The package is written to `android/app/build/outputs/apk/debug/app-debug.apk`. On Windows use `gradlew.bat` instead of `./gradlew`. The app icons and splash screens come from `assets/logo.svg`; regenerate them with `npm run mobile:icons`.

**iPhone app.** On a Mac with Xcode, open `ios/App/App.xcodeproj` (or the Swift package in `ios/App`), pick your team in the signing settings, and run it on a phone or simulator. Run `npm run mobile:web && npx cap sync ios` first after you change the phone pages.

## Publish to GitHub

### One click (Windows)

1. Install Git from https://git-scm.com/download/win.
2. Create the empty repository `everyday-alpha` at https://github.com/new. Set owner `richardbogdanwerner-svg`, visibility Public, and add no README.
3. Double-click `publish.bat` in the project folder. Sign in to GitHub when the browser asks.

The script makes the local repository, adds the remote, pushes `main` and the `v0.1.0-alpha.3` tag, and explains any error in plain words. To publish to a different repository, drag the folder onto a terminal and run `publish.bat https://github.com/you/your-repo.git`. On Linux or macOS, run `./publish.sh` the same way.

### Replace the files in a repo that already exists

Double-click `override.bat` (Windows) or run `./override.sh` (Linux, macOS). It copies the repo to a temporary folder, replaces every file with the local ones, commits and pushes. Add `--force` when GitHub refuses the normal push because the histories differ; that replaces the branch content. Example: `override.bat --force`.

In the browser instead: open the repo, click **Add file → Upload files**, then drag the replacement files in. A file with the same name and path replaces the old one when you commit.

### By hand

The repository is ready to push as it is. It has a `.gitignore` that keeps secrets out, a CI workflow in `.github/workflows/ci.yml`, and the MIT license in `LICENSE`.

```bash
# 1. Create an empty repository on github.com (no README, no .gitignore).
git remote add origin https://github.com/<your-account>/<your-repo>.git

# 2. Push the code.
git branch -M main
git push -u origin main
```

GitHub Actions runs typecheck, lint, tests and the production build on every push to `main` and on every pull request. The build needs no secrets.

Suggested text for the repository's **About** field (350 character limit):

```
60 everyday tools in one calm, fast workspace: merge and organize PDFs, make invoices, record your screen, clean text, format JSON and more. Files stay in your browser. Next.js 16, React 19, TypeScript. Alpha build.
```

Suggested topics:

```
nextjs react typescript tailwindcss productivity tools pdf supabase open-source alpha
```

Suggested social preview image: `docs/screenshots/social-preview.png` (1280×640). Upload it in **Settings → General → Social preview**.

To deploy the site from the same repository, see [docs/deployment.md](docs/deployment.md).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Start the production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Unit tests (Vitest) |
| `npm run seed` | Regenerate `supabase/seed.sql` from the catalog |
| `npm run desktop:start` | Open the desktop app window from source |
| `npm run desktop:build` | Build the Next.js server that the desktop app carries |
| `npm run desktop:package` | Build the desktop installer for the current OS (also `:win`, `:mac`, `:linux`) |
| `npm run mobile:web` | Build the offline phone pages into `mobile/out` |
| `npm run mobile:sync` | Build the phone pages and copy them into the Android and iOS projects |
| `npm run mobile:android` | Build the phone pages and the debug Android package |
| `npm run mobile:icons` | Regenerate the Android icons and splash screens from `assets/logo.svg` |

## Enable server features

1. **Supabase**: create a project, run `supabase/migrations/0001_init.sql` and then `supabase/seed.sql` in the SQL editor. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`.
2. **Admin**: set `ADMIN_EMAILS` to your email. The env list grants admin access; you can also set `profiles.role = 'admin'`.
3. **AI**: set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`, `OPENAI_BASE_URL`).
4. **Stripe**: set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and the four `STRIPE_PRICE_*` price IDs. Point the webhook to `/api/stripe/webhook`.

Full instructions: [docs/deployment.md](docs/deployment.md). Security notes: [docs/security.md](docs/security.md). Architecture: [docs/architecture.md](docs/architecture.md). Checklist: [docs/production-checklist.md](docs/production-checklist.md).

## Project structure

```
src/
  app/            routes: (marketing), (auth), dashboard, admin, api
  components/     ui primitives, layout, tools, dashboard, admin
  features/       authentication, workspace, search
  lib/            supabase, auth, security, subscriptions, payments
  modules/        pure tool logic + catalog (single source of truth)
electron-app/     desktop app window (Electron main process, loading page, icon)
mobile/           offline phone pages (static Next.js build)
android/          Android app project (Capacitor)
ios/              iPhone and iPad app project (Capacitor)
assets/           logo source for the phone app icons and splash screens
scripts/          helper scripts (desktop runtime, seed, icons)
supabase/
  migrations/     schema, RLS, triggers, credit function
  seed.sql        plans and the tool registry (generated)
tests/unit/       Vitest tests
docs/             architecture, deployment, security, checklist, limits
```

## License

MIT. See [LICENSE](LICENSE).

## Honest status

TypeScript, ESLint, unit tests and the production build pass in this repository. The Supabase, OpenAI and Stripe paths are implemented but were **not run against live services**, because no credentials were available. Treat them as untested until you run them in a staging project.

The desktop installers and the Android package are built by GitHub Actions, but they were not run on a real Windows, macOS or Android device by the project author. The desktop window was not opened in the build environment. On a phone, the offline pages were checked in a desktop browser. Install one and try it before you depend on it.

No regulatory certification (for example SOC 2 or GDPR certification) is claimed. The privacy and terms pages are plain-language templates, not legal advice.
