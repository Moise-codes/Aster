import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/section";
import { footerColumns as columns, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative">
      <Container className="grid gap-12 pb-12 pt-6 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div className="flex flex-col gap-5">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted">
            {site.description}
          </p>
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
      <Container className="flex flex-col items-start justify-between gap-3 pb-10 text-xs text-subtle sm:flex-row sm:items-center">
        <span>© {new Date().getFullYear()} Umuhanga. All rights reserved.</span>
        <span>Built for developers everywhere.</span>
      </Container>
    </footer>
  );
}
