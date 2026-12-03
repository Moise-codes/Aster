export const site = {
  name: "Umuhanga",
  tagline: "The expert engineer in your editor.",
  description:
    "Umuhanga is an AI-native code editor you can shape like your own workshop, with an agent that plans, writes, runs and reviews code alongside you, in the browser and on the desktop.",
  url: "https://umuhanga.com",
  origin: "Kigali, Rwanda",
  email: "hello@umuhanga.com",
  /** Honest product stage, shown wherever availability is mentioned. */
  stage: "Early access",
} as const;

export const nav = [
  { label: "Product", href: "/#product" },
  { label: "Agent", href: "/#agent" },
  { label: "Pricing", href: "/pricing" },
  { label: "Roadmap", href: "/roadmap" },
  { label: "Changelog", href: "/changelog" },
  { label: "About", href: "/about" },
] as const;

/** The header splits the links around the centered logo. */
export const navLeft = nav.slice(0, 3);
export const navRight = nav.slice(3);

export const footerColumns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/#product" },
      { label: "Agent", href: "/#agent" },
      { label: "Customize", href: "/#customize" },
      { label: "Pricing", href: "/pricing" },
      { label: "Download", href: "/download" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Roadmap", href: "/roadmap" },
      { label: "Changelog", href: "/changelog" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" },
    ],
  },
] as const;
