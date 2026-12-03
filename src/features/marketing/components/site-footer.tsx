import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Container } from "@/components/ui/section";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Editor", href: "/#product" },
      { label: "Agent", href: "/#agent" },
      { label: "Customize", href: "/#customize" },
      { label: "Pricing", href: "/pricing" },
      { label: "Download", href: "/download" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Changelog", href: "/changelog" },
      { label: "Docs", href: "/docs" },
      { label: "Blog", href: "/blog" },
      { label: "Status", href: "/status" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "/legal/privacy" },
      { label: "Terms", href: "/legal/terms" },
      { label: "Security", href: "/security" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative border-t border-border">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="flex flex-col gap-5">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted">
            <span className="text-foreground">Umuhanga</span> /{site.pronunciation}/ — {site.meaning}
          </p>
          <ThemeToggle className="self-start" />
        </div>
        {columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <h3 className="text-eyebrow text-subtle">{column.title}</h3>
            <ul className="flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <Container className="flex flex-col items-start justify-between gap-3 border-t border-border py-6 text-xs text-subtle sm:flex-row sm:items-center">
        <span>© {new Date().getFullYear()} Umuhanga. All rights reserved.</span>
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 rotate-45 bg-accent" aria-hidden="true" />
          Made with care in {site.origin}
        </span>
      </Container>
    </footer>
  );
}
