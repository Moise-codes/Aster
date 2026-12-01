# Aster

**The AI-native code studio.** Describe it. Build it. Ship it — in the browser and on the desktop.

Aster pairs a real browser IDE with an AI engineer that plans, writes, runs and ships code alongside you. It is built for people who would rather build than configure.

![Aster](./build/icon.png)

## What is in the box

| Surface | Details |
| --- | --- |
| **Studio** | CodeMirror 6 editor, file explorer, tabs, breadcrumbs, minimap, VS Code-style activity and status bars |
| **AI agent** | Conversation + agent mode with tools for reading, creating, updating, renaming and deleting files, plus documentation scraping |
| **Inline AI** | Ghost-text suggestions and `Cmd/Ctrl+K` quick edits with reviewable diffs |
| **Runtime** | WebContainer preview with a live terminal, dependency install and hot reload |
| **Projects** | Prompt-created and GitHub-imported projects, autosave, rename, delete, command palette |
| **GitHub** | Import repositories and export finished projects |
| **Desktop** | Electron shell for macOS, Windows and Linux, packaged with the Next.js standalone server |
| **Marketing** | Animated landing with a live dot-globe and a scroll-expanding studio preview, about, pricing, changelog, contact, download, legal pages and a branded 404 |
| **Auth** | Branded `/sign-in` and `/sign-up` pages with a split-screen product panel, plus modal fallback |
| **Theme** | Dark and light themes with a toggle in the site header and auth pages, following the OS by default |

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4, shadcn/ui, Radix UI
- **Editor:** CodeMirror 6 with a custom Aster theme
- **Data:** Convex (realtime database + file storage)
- **Auth:** Clerk (GitHub OAuth supported)
- **Background jobs:** Inngest + AgentKit
- **AI:** Anthropic Claude and Google Gemini via the AI SDK
- **Runtime:** WebContainer API + xterm.js
- **Desktop:** Electron + electron-builder
- **Monitoring:** Sentry

## Quickstart

### 1. Install

```bash
npm install
```

### 2. Configure

```bash
cp .env.example .env.local
```

Use the setup links below to create credentials, then copy their values into
`.env.local`. Keep secret keys private and never commit that file. The public
Clerk publishable key and Convex URL are intended for browser use; all other
credentials should stay server-side.

| Variables | Where to get them | Needed for |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | [Clerk dashboard](https://dashboard.clerk.com/) → **API keys** | Sign in and account access |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`, `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | No provider key needed; keep the defaults in `.env.example` | Branded auth routes and post-auth destination |
| `NEXT_PUBLIC_CONVEX_URL`, `CONVEX_DEPLOYMENT` | [Convex dashboard](https://dashboard.convex.dev/) or run `npx convex dev` | Database, projects and file storage |
| `CLERK_JWT_ISSUER_DOMAIN` | In the Convex deployment, set the issuer URL from your Clerk JWT template with `npx convex env set CLERK_JWT_ISSUER_DOMAIN <issuer-url>` | Clerk authentication for Convex queries |
| `ASTER_CONVEX_INTERNAL_KEY` | Generate a long random value with a password manager | Protects internal Convex operations; use the same value in the app and Convex deployment |
| `ANTHROPIC_API_KEY` | [Anthropic Console](https://console.anthropic.com/settings/keys) | Claude model access |
| `GOOGLE_GENERATIVE_AI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) | Gemini model access; either this or Anthropic is required |
| `FIRECRAWL_API_KEY` | [Firecrawl dashboard](https://www.firecrawl.dev/app) | Optional URL scraping for the agent |
| `SENTRY_DSN` | [Sentry](https://sentry.io/) → project settings → **Client Keys (DSN)** | Optional error monitoring |
| `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY` | [Inngest dashboard](https://app.inngest.com/) → your app → **Manage** → **Keys** | Background jobs; local development can use `npx inngest-cli@latest dev` |
| `ASTER_DESKTOP_URL`, `ASTER_DESKTOP_PORT`, `ASTER_DEVTOOLS` | Set these only for the Electron desktop app; see `.env.example` | Optional desktop runtime settings |
| `NEXT_PUBLIC_DESKTOP_MAC_URL`, `NEXT_PUBLIC_DESKTOP_WINDOWS_URL`, `NEXT_PUBLIC_DESKTOP_LINUX_URL` | Set these to your published installer links | Optional download buttons on `/download` |

For GitHub sign-in, configure the GitHub social connection in [Clerk](https://dashboard.clerk.com/). For deployment, add the same required variables to your host's environment settings (for example, [Vercel project settings](https://vercel.com/docs/projects/environment-variables)).

Without Clerk and Convex keys the app still builds and the marketing site renders; the dashboard shows a setup screen instead of failing.

### 3. Run

```bash
npx convex dev        # terminal 1
npx inngest-cli@latest dev   # terminal 2
npm run dev           # terminal 3
```

Open [http://localhost:3000](http://localhost:3000).

## Desktop app

The Electron shell loads the hosted studio when `ASTER_DESKTOP_URL` is set. Without it, a production build starts the bundled Next.js standalone server on `127.0.0.1:3137` using Electron's embedded Node runtime.

```bash
# Browser + Electron with hot reload
npm run desktop:dev

# Build and launch against a local production server
npm run build
npm run desktop:start

# Create installers (dmg/zip, nsis, AppImage/deb)
npm run desktop:package
```

Packaged output goes to `dist/`. The builder copies `.next/standalone`, `.next/static` and `public` into the app resources, so the desktop build works without a separate web server.

> Release distribution: set `NEXT_PUBLIC_DESKTOP_MAC_URL`, `NEXT_PUBLIC_DESKTOP_WINDOWS_URL` and `NEXT_PUBLIC_DESKTOP_LINUX_URL` to your signed artifact URLs. Until then, the download page routes platform buttons to the contact page.

## Editor shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘/Ctrl + K` | Quick edit selected code |
| `⌘/Ctrl + P` | Quick open a file |
| `⌘/Ctrl + J` | Toggle the Aster AI panel |
| `⌘/Ctrl + B` | Toggle the explorer |
| `⌘/Ctrl + K` (dashboard) | Command palette / all projects |
| `⌘/Ctrl + I` (dashboard) | Import from GitHub |

## Project structure

```
electron/                 Electron main + preload
build/                    App icon and packager resources
convex/                   Schema, projects, files, conversations, system API
src/
├── app/
│   ├── (marketing)/      Public site: landing, about, pricing, changelog,
│   │                     contact, download, legal, 404
│   ├── (app)/            Auth-gated dashboard and project studio
│   └── api/              Messages, quick edit, suggestion, GitHub, Inngest
├── components/
│   ├── brand.tsx         Aster mark / wordmark / lockup
│   ├── ai-elements/      Conversation, prompt and message primitives
│   └── ui/               shadcn/ui primitives
├── features/
│   ├── conversations/    Chat UI + agent tools
│   ├── editor/           CodeMirror, tabs, quick open, workspace store
│   ├── marketing/        Site sections, data and marketing components
│   ├── preview/          WebContainer + terminal
│   └── projects/         Dashboard, explorer, workspace shell, GitHub flows
└── lib/                  Utilities and lazy service clients
```

## Design system

Aster's visual language is documented in [BRAND.md](./BRAND.md): near-black surfaces, Geist for UI, Space Grotesk for display, Source Serif 4 italic for editorial accents, and mint/sky/amber signal colors. Fonts are self-hosted in `public/fonts` so builds do not depend on Google Fonts.

## Scripts

```bash
npm run dev              # Next.js dev server
npm run build            # Production build (standalone output)
npm run start            # Serve the production build
npm run lint             # ESLint
npm run desktop:dev      # Next.js + Electron
npm run desktop:start    # Electron against localhost
npm run desktop:package  # Build + create installers
```

## Notes and limitations

- The contact form validates and confirms locally; connect an email provider before launch.
- Billing screens are presentational. Wire Stripe before charging customers.
- Tests are not included yet; verification currently covers TypeScript, ESLint and the production build.
- WebContainer requires cross-origin isolation. The required COOP/COEP headers are set in `next.config.ts`.

## License

Proprietary. © Aster Labs, Inc.
