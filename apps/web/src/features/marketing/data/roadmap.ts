export type Status = "shipped" | "in-progress" | "planned";

export const roadmap: { area: string; items: { title: string; body: string; status: Status }[] }[] = [
  {
    area: "Foundation",
    items: [
      { title: "Brand and design system", body: "One palette, type scale, components and motion, shared by the site and the app.", status: "shipped" },
      { title: "Website", body: "Landing, pricing, roadmap, changelog, about, download, contact and legal pages.", status: "shipped" },
      { title: "App interface", body: "Sign in, dashboard, editor workbench and settings.", status: "in-progress" },
    ],
  },
  {
    area: "Editor",
    items: [
      { title: "Workbench", body: "Explorer, tabs, split panels, command palette and a status bar you can rearrange.", status: "in-progress" },
      { title: "Themes and keymaps", body: "Dark, Light, Midnight and High Contrast themes; VS Code shortcuts, with Vim mode to follow.", status: "in-progress" },
      { title: "Settings that follow you", body: "Your layout, theme and preferences synced to every device you sign in on.", status: "planned" },
    ],
  },
  {
    area: "Accounts and projects",
    items: [
      { title: "Accounts", body: "Email and GitHub sign-in, built on our own backend.", status: "in-progress" },
      { title: "Cloud projects", body: "Projects and files stored safely, opened from any browser.", status: "in-progress" },
      { title: "GitHub import and export", body: "Bring a repository in, push your work back out.", status: "planned" },
    ],
  },
  {
    area: "Agent",
    items: [
      { title: "Chat with project context", body: "Ask about your code and mention files with @.", status: "in-progress" },
      { title: "Plan, diff and review", body: "The agent proposes a plan, edits files as reviewable diffs and waits for your call.", status: "in-progress" },
      { title: "Runs its own checks", body: "Installs, builds and tests in the terminal, then fixes what fails.", status: "planned" },
      { title: "Completions and ⌘K edits", body: "Multi-line suggestions and inline edits from a selection.", status: "planned" },
    ],
  },
  {
    area: "Everywhere you work",
    items: [
      { title: "Terminal and live preview", body: "Run dev servers and see your app beside your code.", status: "planned" },
      { title: "Desktop apps", body: "macOS, Windows and Linux. The app shell is built; signed installers come next.", status: "in-progress" },
    ],
  },
];
