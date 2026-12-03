# Umuhanga

Umuhanga is a code editor with a built-in coding agent. You write code in a familiar workbench (file explorer, tabs, editor, terminal panel, command palette), and the agent reads your project and proposes changes. Nothing the agent writes is saved until you review it and keep it.

It runs in the browser, and a desktop app wraps the same workbench for macOS, Windows and Linux.

## Features

- **Workbench.** Resizable explorer, editor tabs, bottom panel and agent panel. Built on CodeMirror 6, with syntax highlighting for TypeScript, JavaScript, HTML, CSS, JSON, Markdown and Python.
- **Agent.** Streams its replies, reads project files through tools, and proposes whole-file edits. You keep or discard each one.
- **Projects.** Create projects from templates. Files save to the server automatically while you type.
- **Accounts.** Email and password sign-up, sign-in, sessions and password reset.
- **Themes.** Dark, Light, Midnight and High Contrast, plus settings for font size, tab size, word wrap, line numbers, keymap and panel layout.
- **Website.** Landing, pricing, roadmap, changelog, about, download, contact, privacy and terms pages.
- **Desktop app.** Electron shell with a hardened window, saved window state, `umuhanga://` deep links and an offline screen.

## Architecture

The repository is an npm workspaces monorepo.

```
apps/
  web/        Next.js 16 app: website, auth pages, dashboard, settings and the workbench
  api/        Hono API server: auth, projects and files, contact forms, the agent
  desktop/    Electron shell that loads the web app
packages/
  db/         Drizzle schema, database client and migrations
  shared/     Zod schemas and types shared by the web app and the API
```

During development, the web app runs on port 3000 and proxies `/api/*` to the API on port 4000. The browser therefore talks to a single origin, and session cookies stay first-party.

### Stack

| Layer | Technology |
| --- | --- |
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| UI | Radix UI primitives, Motion, Lucide icons, cmdk, react-resizable-panels |
| Editor | CodeMirror 6 |
| State | Zustand |
| API | Hono on Node.js, Zod validation |
| Auth | Better Auth (email and password, database sessions) |
| Database | PostgreSQL with Drizzle ORM |
| Agent | Anthropic Messages API with streaming tool use, delivered to the browser over server-sent events |
| Desktop | Electron with electron-builder |

### API

| Route | Purpose |
| --- | --- |
| `/api/auth/*` | Sign up, sign in, sign out, session, password reset (Better Auth) |
| `GET /api/health` | Liveness and database check |
| `GET, POST /api/v1/projects` | List and create projects |
| `GET, PATCH, DELETE /api/v1/projects/:id` | Read, rename and delete a project |
| `PUT, DELETE /api/v1/projects/:id/files` | Write and delete files |
| `GET, POST /api/v1/projects/:id/agent` | Conversation history and a streaming agent run |
| `POST /api/v1/forms/contact` | Contact form |
| `POST /api/v1/forms/release-signup` | Desktop release notifications |

### Web routes

| Area | Routes |
| --- | --- |
| Website | `/`, `/pricing`, `/roadmap`, `/changelog`, `/about`, `/download`, `/contact`, `/legal/privacy`, `/legal/terms` |
| Auth | `/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password` |
| App | `/dashboard`, `/settings`, `/projects/[projectId]` |

## Getting started

### Requirements

- Node.js 22 or later
- PostgreSQL 16 or later
- An Anthropic API key, if you want to use the agent

### 1. Install

```bash
npm install
```

The Electron binary is large. If you are not working on the desktop app, skip its download for now:

```bash
ELECTRON_SKIP_BINARY_DOWNLOAD=1 npm install
```

### 2. Create the database

```bash
sudo -u postgres psql -c "CREATE ROLE umuhanga WITH LOGIN PASSWORD 'choose-a-password';"
sudo -u postgres psql -c "CREATE DATABASE umuhanga OWNER umuhanga;"
```

### 3. Configure

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | `postgres://umuhanga:<password>@127.0.0.1:5432/umuhanga` |
| `BETTER_AUTH_SECRET` | A random string of at least 32 characters, for example from `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | The origin users visit, `http://localhost:3000` in development |
| `WEB_ORIGIN` | The web app origin, `http://localhost:3000` in development |
| `API_PORT` | Port for the API server, `4000` by default |
| `ANTHROPIC_API_KEY` | Enables the agent. Without it the agent panel reports that it is unavailable. |

### 4. Migrate

```bash
npm run db:generate
npm run db:migrate
```

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000. In development, password reset links are written to the API log, because email delivery is not configured yet.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Web app and API together |
| `npm run dev:web` | Web app only |
| `npm run dev:api` | API only |
| `npm run dev:desktop` | Desktop app pointed at the local web app |
| `npm run dist:desktop` | Build desktop installers |
| `npm run db:generate` | Generate a migration from schema changes |
| `npm run db:migrate` | Apply migrations |
| `npm run db:studio` | Browse the database |
| `npm run typecheck` | Type-check every workspace |
| `npm run lint` | Lint every workspace |
| `npm run build` | Production build of every workspace |

## Desktop

```bash
npm rebuild electron      # only if the binary was skipped during install
npm run dev:desktop
npm run dist:desktop      # installers are written to apps/desktop/release
```

By default the desktop app loads `https://umuhanga.com/dashboard`. Set `UMUHANGA_URL` to point it somewhere else. See [apps/desktop/README.md](apps/desktop/README.md) for details on signing and icons.

## Design

- The palette is a set of warm neutrals with a single gold accent. Every color is a token in `apps/web/src/app/globals.css`, and switching themes swaps those tokens.
- Interface text uses Inter; code uses JetBrains Mono. Both fonts are bundled locally.
- The visual effects (globe, scroll reveals, gradients) are written in the project itself rather than taken from a UI kit.

## Security notes

- Passwords are hashed, and sessions live in the database behind HTTP-only cookies.
- Every request body is validated with Zod. Every project route checks ownership.
- Auth, forms and the agent are rate limited.
- The agent can only propose edits. Files change only when the user keeps a proposal.
- Never commit `.env`.
