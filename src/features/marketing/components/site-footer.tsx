import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";

import { AsterLogo, AsterMark } from "@/components/brand";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Studio", href: "/dashboard" },
      { label: "Pricing", href: "/pricing" },
      { label: "Changelog", href: "/changelog" },
      { label: "Desktop app", href: "/download" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of service", href: "/legal/terms-of-service" },
      { label: "Privacy policy", href: "/legal/privacy-policy" },
    ],
  },
];

export const SiteFooter = () => {
  return (
    <footer className="relative overflow-hidden">
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.35fr_2fr]">
          <div className="max-w-xs">
            <AsterLogo />
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Ideas in. Software out. The AI-native code studio for people who
              would rather build than configure.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
            >
              Talk to the team
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
                  {column.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="group inline-flex items-center gap-1 text-sm text-foreground/70 transition-colors hover:text-foreground"
                      >
                        {link.label}
                        <ArrowUpRightIcon className="size-3 opacity-0 transition-opacity group-hover:opacity-60" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 pt-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Aster Labs, Inc. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made for builders
            <AsterMark className="size-3 text-foreground/70" />
            in the browser and on the desktop.
          </p>
        </div>
      </div>

    </footer>
  );
};
