# Umuhanga

> **umuhanga** /oo-moo-HAHN-gah/ — Kinyarwanda for *an expert*: someone deeply skilled at their craft.

Umuhanga is an AI-native code editor you can shape like your own workshop, with an agent that plans, writes, runs and reviews code beside you — in the browser and on the desktop. Designed and engineered in Kigali, Rwanda.

## Status

The project is being rebuilt from scratch in phases. The previous implementation (as "Aster") lives on the `legacy/aster` branch for reference.

| Phase | Scope | State |
| --- | --- | --- |
| 0 | Brand, design system, project foundation | ✅ Done |
| 1 | Website — landing, pricing, roadmap, changelog, about, download, contact, privacy, terms | ✅ Done |
| 2 | App UI — sign in/up, dashboard, editor workbench, agent panel, settings (on preview data) | ✅ Done |
| 3 | Backend — API, auth, agent loop, streaming | ⏳ Next |
| 4 | Database — schema, migrations, real data | Planned |
| 5 | Runtime — real terminal, preview, sandbox, GitHub | Planned |
| 6 | Desktop — Electron shell, native title bar, installers | Planned |
| 7 | Polish — billing, monitoring, tests, deploy | Planned |

### Preview mode

Until the backend lands, every server call goes through `src/lib/preview-api.ts`, and sessions, projects
and preferences are kept in the browser (`src/stores/*`). Sign up with any email to try the app. Phase 3
replaces these stand-ins without changing the screens.

## Routes

| Area | Routes |
| --- | --- |
| Website | `/`, `/pricing`, `/roadmap`, `/changelog`, `/about`, `/download`, `/contact`, `/legal/privacy`, `/legal/terms` |
| Auth | `/sign-in`, `/sign-up`, `/forgot-password` |
| App | `/dashboard`, `/settings`, `/projects/[projectId]` (workbench) |

### Workbench shortcuts

`Ctrl/⌘ P` go to file · `Ctrl/⌘ K` command palette · `Ctrl/⌘ B` sidebar · `Ctrl/⌘ J` terminal · `Ctrl/⌘ I` agent · `Ctrl/⌘ ⇧ E/F/G` explorer, search, source control

## Design system

- **One palette.** Warm "ink" neutrals and a single accent, *Ikirezi gold* (ikirezi: "pearl, something precious"). Every color is a token in `src/app/globals.css`; components never hard-code colors.
- **Dark first, light as an equal.** Themes switch by swapping tokens (`data-theme` on `<html>`).
- **Type.** Inter for interface and display, JetBrains Mono for code. Both are bundled locally under the SIL Open Font License.
- **Motifs.** The logo's three nested peaks echo Rwanda's hills and the zigzags of Imigongo art; the Imigongo pattern appears as a subtle background texture.
- **Effects built in-house.** Spotlight cards, border beams, marquee, scroll reveal and the WebGL-free canvas globe are all local components — no UI-kit dependencies.

## Stack (so far)

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4 with design tokens
- Radix UI primitives for accessible behavior (dialog, accordion, …)
- Motion for animation, Lucide for icons
- CodeMirror 6 for the editor, react-resizable-panels for the workbench, cmdk for the command palette
- Zustand for client state

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

## Project layout

```
src/
  app/                  routes (marketing group, root layout, 404)
  components/
    brand/              logo mark and wordmark
    effects/            globe, spotlight card, marquee, reveal
    theme/              theme script and toggle
    ui/                 buttons, badges, layout primitives
  features/
    marketing/          website sections, data and forms
    auth/               sign in, sign up, password reset
    app/                app shell, dashboard, settings
    workbench/          editor, explorer, terminal, agent panel, command palette
    projects/           project templates
  stores/               session, projects and preferences (preview storage)
  lib/                  utilities and site config
```
