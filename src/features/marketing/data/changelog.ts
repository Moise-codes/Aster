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
      { type: "new", text: "The Umuhanga name and mark, inspired by Rwanda's hills and Imigongo art." },
      { type: "new", text: "Design tokens with Ikirezi gold, dark and light themes, Inter and JetBrains Mono." },
      { type: "new", text: "Landing page with a live editor demo, agent walkthrough, theme customizer and a globe drawn from scratch." },
    ],
  },
];
