export type Status = "shipped" | "in-progress" | "planned";

export const roadmap: { area: string; items: { title: string; body: string; status: Status }[] }[] = [
  {
    area: "Foundation",
    items: [
      { title: "Brand and design system", body: "One palette, type scale, components and motion, shared by the site and the app.", status: "shipped" },
      { title: "Website", body: "Landing, pricing, roadmap, changelog, about, download, contact and legal pages.", status: "shipped" },
      { title: "App interface", body: "Sign in, dashboard, editor workbench and settings.", status: "shipped" },
    ],
  },
  {
    area: "Editor",
    items: [
      { title: "Workbench", body: "Explorer, tabs, split panels, command palette and a status bar you can rearrange.", status: "shipped" },
      { title: "Themes and keymaps", body: "Dark, Light, Midnight and High Contrast themes, with VS Code or Vim keys.", status: "shipped" },
      { title: "Settings that follow you", body: "Your layout, theme and preferences synced to every device you sign in on.", status: "planned" },
    ],
  },
  {
    area: "Accounts and projects",
    items: [
      { title: "Accounts", body: "Email, Google and GitHub sign-in, built on our own backend.", status: "shipped" },
      { title: "Cloud projects", body: "Projects and files stored safely, opened from any browser.", status: "shipped" },
      { title: "GitHub import and export", body: "Import a repository, publish a project, then commit, push and pull.", status: "shipped" },
    ],
  },
  {
    area: "Agent",
    items: [
      { title: "Chat with project context", body: "Ask about your code, mention files with @, or send a selection with ⌘L.", status: "shipped" },
      { title: "Reviewable edits", body: "The agent proposes changes as diffs and waits for you to keep or discard each one.", status: "shipped" },
      { title: "Runs its own checks", body: "Installs, builds and tests in the terminal, then fixes what fails.", status: "planned" },
      { title: "Inline completions", body: "Multi-line suggestions as you type.", status: "planned" },
    ],
  },
  {
    area: "Everywhere you work",
    items: [
      { title: "Terminal and live preview", body: "Real shells for every project, and a preview of your running app beside your code.", status: "shipped" },
      { title: "Desktop apps", body: "macOS, Windows and Linux, with automatic updates.", status: "shipped" },
    ],
  },
];
