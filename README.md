# Umuhanga

Umuhanga is a code editor with a built-in coding agent. You work in a familiar workbench (file explorer, tabs, editor, terminal, live preview, command palette), and the agent reads your project and proposes changes as diffs. Nothing the agent writes is saved until you keep it.

It runs in the browser, and a desktop app for macOS, Windows and Linux opens the same projects.

## Features

- **Workbench.** Resizable explorer, editor tabs, terminal and preview panel, and agent panel. CodeMirror 6 with highlighting for TypeScript, JavaScript, HTML, CSS, JSON, Markdown and Python. VS Code or Vim keys.
- **Agent.** Streams its replies, reads project files through tools, and proposes edits shown as line diffs that you keep or discard. Mention files with `@`, or send a selection from the editor with `Ctrl/Cmd L`. Runs on Claude Opus 5.5 with the server's key or a key each person adds in Settings.
- **Terminal.** Real shells for each project, run on the host in development or in a per-project Docker container in production. Changes commands make to files sync back to the project.
- **Live preview.** Opens a running dev server, or serves the project's files as a static site, on a separate origin from the app.
- **GitHub.** Import a repository, publish a project to a new repository, then commit, push and pull from the source control panel, with conflict detection.
- **Accounts.** Email and password, Google and GitHub sign-in, linked accounts, email confirmation, password reset and change, signed-in devices, data export and account deletion.
- **Projects.** Templates, autosave while you type, rename and delete.
- **Themes.** Dark, Light, Midnight and High Contrast, plus font size, tab size, word wrap, line numbers and panel layout.
- **Website.** Landing, pricing, roadmap, changelog, about, download, contact, privacy and terms pages.
- **Desktop app.** Electron shell with a hardened window, in-app OAuth, automatic updates from GitHub Releases, saved window state and `umuhanga://` deep links.

## Architecture

The repository is an npm workspaces monorepo.

```
apps/
  web/        Next.js 16 app: website, auth pages, dashboard, settings and the workbench
  api/        Hono API server: auth, projects, agent, terminal sockets, preview server, GitHub
  desktop/    Electron shell that loads the web app
packages/
  db/         Drizzle schema, database client and migrations
  shared/     Zod schemas and types shared by the web app and the API
docker/       Dockerfiles for the API, the web app and the project runtime
```

In development the web app runs on port 3000 and proxies `/api/*` to the API on port 4000, so the browser talks to one origin and session cookies stay first-party. Terminal WebSockets connect to the API directly with a short-lived signed ticket. Previews are served by the API on port 4100, a separate origin, so code in a previewed project can never read the app's pages or cookies.

### Stack

| Layer | Technology |
| --- | --- |
| Web | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| UI | Radix UI primitives, Motion, Lucide icons, cmdk, react-resizable-panels |
| Editor and terminal | CodeMirror 6, xterm.js |
| State | Zustand |
| API | Hono on Node.js, Zod validation, WebSockets |
| Auth | Better Auth (email and password, Google, GitHub, database sessions) |
| Database | PostgreSQL with Drizzle ORM; optional Redis for shared rate limits |
| Agent | Anthropic Messages API with streaming tool use, delivered over server-sent events |
| Email | Nodemailer over any SMTP server |
| Desktop | Electron, electron-builder, electron-updater |

### API

| Route | Purpose |
| --- | --- |
| `/api/auth/*` | Sign up, sign in (email, Google, GitHub), sessions, password reset, linked accounts, account deletion |
| `GET /api/health` | Liveness and database check |
| `GET /api/v1/config` | Which optional features this server has turned on |
| `GET, POST /api/v1/projects` | List and create projects |
| `GET, PATCH, DELETE /api/v1/projects/:id` | Read, rename and delete a project |
| `PUT, DELETE /api/v1/projects/:id/files` | Write and delete files |
| `GET, POST, DELETE /api/v1/projects/:id/agent` | Conversation history, a streaming agent run, and starting over |
| `POST /api/v1/projects/:id/runtime/terminal` | Ticket for a terminal WebSocket at `/api/v1/runtime/terminal` |
| `POST /api/v1/projects/:id/runtime/preview` | Link that opens the project's preview |
| `GET /api/v1/github/status`, `/repos` | GitHub connection and repositories |
| `POST /api/v1/github/import` | Create a project from a repository |
| `GET /api/v1/github/projects/:id` | Linked repository and changed files |
| `POST /api/v1/github/projects/:id/publish`, `/push`, `/pull` | Publish, commit and push, pull |
| `GET /api/v1/account/keys`, `PUT, DELETE /api/v1/account/keys/anthropic` | Each person's own Anthropic key, stored encrypted |
| `GET /api/v1/account/export` | Everything stored for the account, as JSON |
| `POST /api/v1/forms/contact`, `/release-signup` | Contact form and release emails |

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
- For terminals in development: bash and a C++ toolchain for `node-pty` (`build-essential` on Debian and Ubuntu, Xcode command line tools on macOS). Without the toolchain, terminals still work through `script`, without resizing.

### 1. Install

```bash
npm install
```

To skip the large Electron download when you are not working on the desktop app:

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

`.env.example` documents every variable. Only two are required:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | `postgres://umuhanga:<password>@127.0.0.1:5432/umuhanga` |
| `BETTER_AUTH_SECRET` | A random string of at least 32 characters, for example from `openssl rand -base64 32` |

Each optional feature turns on when its variables are set:

| Feature | Variables | Setup |
| --- | --- | --- |
| Google sign-in | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Create an OAuth client of type "Web application" in Google Cloud Console. Redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google` |
| GitHub sign-in and repositories | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Create an OAuth app under GitHub Settings, Developer settings. Callback URL: `<BETTER_AUTH_URL>/api/auth/callback/github` |
| Email | `SMTP_URL`, `MAIL_FROM`, `CONTACT_INBOX` | Any SMTP server. Without it, emails are printed in the API log. |
| Agent | `ANTHROPIC_API_KEY` | A shared key. People can also add their own in Settings. |
| Terminals and preview | `RUNTIME_MODE`, `PREVIEW_ORIGIN` | `local` for development, `docker` for production (see below). |
| Shared rate limits | `REDIS_URL` | Needed only with more than one API instance. |

### 4. Migrate

```bash
npm run db:generate
npm run db:migrate
```

Commit the generated files in `packages/db/migrations`.

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000.

## Terminals in production

`RUNTIME_MODE=local` runs shells as the API's own user, which suits development and single-user setups. It is refused when `NODE_ENV=production` unless `RUNTIME_ALLOW_LOCAL_IN_PRODUCTION=true`.

For anything shared, use Docker:

```bash
docker build -f docker/runtime.Dockerfile -t umuhanga-runtime:latest docker
```

Then set `RUNTIME_MODE=docker`. Each project gets its own container with 2 CPUs, 2 GB of memory and a process limit, and files are shared with it through the workspace folder. Serve previews from their own domain (for example `PREVIEW_ORIGIN=https://umuhanga-preview.app`), not a subdomain of the app.

## Docker

```bash
cp .env.example .env    # set DB_PASSWORD, BETTER_AUTH_SECRET and any optional keys
docker compose up --build
```

This runs Postgres, Redis, the API (applying migrations on start) and the web app on http://localhost:3000. `docker-compose.yml` explains how to turn on terminals inside the stack.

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
| `npm test` | Run the test suites |
| `npm run build` | Production build of every workspace |

## Desktop

```bash
npm rebuild electron      # only if the binary was skipped during install
npm run dev:desktop
```

Push a tag such as `v0.4.0` and the release workflow builds installers for every platform, attaches them to a GitHub release, and installed apps update from it. See [apps/desktop/README.md](apps/desktop/README.md) for the server URL, signing and icons.

## Design

- The palette is a set of warm neutrals with a single gold accent. Every color is a token in `apps/web/src/app/globals.css`, and switching themes swaps those tokens.
- Interface text uses Inter; code uses JetBrains Mono. Both fonts are bundled locally.
- The visual effects (globe, scroll reveals, gradients) are written in the project itself rather than taken from a UI kit.

## Security notes

- Passwords are hashed, and sessions live in the database behind HTTP-only cookies.
- Every request body is validated with Zod. Every project route checks ownership.
- Auth, forms, GitHub, terminals and the agent are rate limited.
- Keys people store are encrypted with AES-256-GCM. GitHub tokens are used only for actions the person starts.
- Terminal processes never receive the API's environment variables.
- Previews run on a separate origin, and the preview proxy strips Umuhanga's cookies before forwarding requests.
- The agent can only propose edits. Files change only when the person keeps a proposal.
- Never commit `.env`.
