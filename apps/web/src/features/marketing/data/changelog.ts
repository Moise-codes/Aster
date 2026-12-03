export type Release = {
  version: string;
  date: string;
  title: string;
  summary: string;
  changes: { type: "new" | "improved" | "fixed"; text: string }[];
};

/** Only work that actually exists goes here. Newest first. */
export const releases: Release[] = [
  {
    version: "0.4.0",
    date: "2026-12-03",
    title: "Terminal, preview, GitHub and more ways to sign in",
    summary: "Projects can now run: real terminals, a live preview, and GitHub import, publish, push and pull.",
    changes: [
      { type: "new", text: "Terminals that run real commands, with changes synced back to your files." },
      { type: "new", text: "Live preview of a running dev server, or of a static site straight from your files." },
      { type: "new", text: "Import a GitHub repository, publish a project, then commit, push and pull from source control." },
      { type: "new", text: "Sign in with Google or GitHub, and connect either to an existing account." },
      { type: "new", text: "Mention files with @ and send a selection to the agent with ⌘L. Proposals show a line-by-line diff." },
      { type: "new", text: "Use your own Anthropic key, encrypted before it is stored." },
      { type: "new", text: "Vim keys, password changes, signed-in devices, email confirmation and account deletion." },
      { type: "new", text: "Desktop installers with automatic updates." },
    ],
  },
  {
    version: "0.3.0",
    date: "2026-12-03",
    title: "Real accounts, saved projects and the agent",
    summary: "The app now runs on its own backend: accounts, projects and files are stored in a database, and the agent works on your real code.",
    changes: [
      { type: "new", text: "Sign up, sign in, sign out and password reset, with sessions stored on our own servers." },
      { type: "new", text: "Projects and files saved to the database, with autosave while you type." },
      { type: "new", text: "The agent reads your files and proposes changes you keep or discard, streamed as it works." },
      { type: "new", text: "A desktop app shell for macOS, Windows and Linux." },
      { type: "improved", text: "A redesigned landing page." },
    ],
  },
  {
    version: "0.2.0",
    date: "2026-12-03",
    title: "The whole frontend, end to end",
    summary:
      "Every page of the site and every screen of the app now exist and link together, running on sample data while the backend is built.",
    changes: [
      { type: "new", text: "Pricing, roadmap, changelog, about, download, contact, privacy and terms pages." },
      { type: "new", text: "Sign in, sign up and password reset screens." },
      { type: "new", text: "Dashboard with projects, and an editor workbench with explorer, tabs, terminal, agent panel and command palette." },
      { type: "new", text: "Settings for theme, editor and keymap preferences." },
      { type: "improved", text: "A cleaner logo mark, and site copy that only describes what is real or on the roadmap." },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-03",
    title: "Hello, Umuhanga",
    summary:
      "A fresh start under a new name. A design system with one palette, a new identity, and the landing page.",
    changes: [
      { type: "new", text: "A new name, logo and visual identity." },
      { type: "new", text: "Design tokens with a single gold accent, dark and light themes, Inter and JetBrains Mono." },
      { type: "new", text: "Landing page with a live editor demo, agent walkthrough, theme customizer and a globe drawn from scratch." },
    ],
  },
];
