export type Plan = {
  id: "free" | "pro" | "team";
  name: string;
  price: { monthly: number; yearly: number };
  blurb: string;
  cta: { label: string; href: string };
  featured?: boolean;
  /** Plans that open after early access are labelled, not sold. */
  availability?: string;
  features: string[];
};

export const plans: Plan[] = [
  {
    id: "free",
    name: "Hobby",
    price: { monthly: 0, yearly: 0 },
    blurb: "The full editor and the agent for your own projects. Free while we are in early access.",
    cta: { label: "Start building free", href: "/sign-up" },
    features: [
      "Browser editor with terminal and preview",
      "AI completions and ⌘K inline edits",
      "Agent with plan, diff and review",
      "Themes, layouts and keymaps",
      "Bring your own model key",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: { monthly: 20, yearly: 16 },
    blurb: "Higher limits and the desktop app, for engineers who ship every day.",
    cta: { label: "Join the waitlist", href: "/sign-up?plan=pro" },
    featured: true,
    availability: "At launch",
    features: [
      "Everything in Hobby",
      "Higher agent and completion limits",
      "Desktop app for macOS, Windows and Linux",
      "Unlimited cloud projects",
      "Email support",
    ],
  },
  {
    id: "team",
    name: "Team",
    price: { monthly: 40, yearly: 32 },
    blurb: "Shared projects and one bill for the whole team.",
    cta: { label: "Talk to us", href: "/contact?topic=team" },
    availability: "Later",
    features: ["Everything in Pro", "Shared projects and agent rules", "Central billing", "Team admin controls"],
  },
];
