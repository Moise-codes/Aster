export type Plan = {
  id: "free" | "pro" | "team";
  name: string;
  price: { monthly: number; yearly: number };
  blurb: string;
  cta: { label: string; href: string };
  featured?: boolean;
  features: string[];
};

export const plans: Plan[] = [
  {
    id: "free",
    name: "Hobby",
    price: { monthly: 0, yearly: 0 },
    blurb: "Everything you need to try the editor and the agent on your own projects.",
    cta: { label: "Start free", href: "/sign-up" },
    features: [
      "Desktop and browser editor",
      "2,000 completions a month",
      "50 agent requests a month",
      "3 cloud projects",
      "Community support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: { monthly: 20, yearly: 16 },
    blurb: "For engineers who ship every day and want the agent at full strength.",
    cta: { label: "Start 14-day trial", href: "/sign-up?plan=pro" },
    featured: true,
    features: [
      "Unlimited completions",
      "500 fast agent requests a month",
      "Unlimited cloud projects",
      "Bring your own model key",
      "Priority model access",
      "Email support",
    ],
  },
  {
    id: "team",
    name: "Team",
    price: { monthly: 40, yearly: 32 },
    blurb: "Shared workspaces, admin controls and billing in one place.",
    cta: { label: "Contact sales", href: "/contact?topic=team" },
    features: [
      "Everything in Pro",
      "Shared projects and rules",
      "SSO and role-based access",
      "Usage analytics",
      "Privacy mode enforced org-wide",
      "Dedicated support",
    ],
  },
];
