"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRightIcon, MenuIcon, XIcon } from "lucide-react";

import { AsterLogo } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/about", label: "About" },
  { href: "/pricing", label: "Pricing" },
  { href: "/changelog", label: "Changelog" },
  { href: "/contact", label: "Contact" },
];

export const SiteHeader = () => {
  const pathname = usePathname();
  // The menu remembers the route it was opened on, so navigating — including
  // back and forward — closes it without an effect syncing state.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const open = openPath !== null && openPath === pathname;
  const setOpen = (next: boolean) => setOpenPath(next ? pathname : null);

  // Nav keeps its pill shape but only earns a surface once the page moves,
  // which is what the reference templates do with their "scroll bg" layer.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          "relative z-50 mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto] items-center gap-3 rounded-full border px-3 pl-4 transition-[height,background-color,border-color,box-shadow] duration-300 ease-out sm:pl-5 md:grid-cols-[1fr_auto_1fr]",
          open
            ? "h-12 border-border bg-background/90 backdrop-blur-xl"
            : scrolled
              ? "h-12 border-border bg-background/85 shadow-[0_16px_44px_-28px_rgba(0,0,0,0.65)] backdrop-blur-xl"
              : "h-14 border-transparent bg-transparent",
        )}
      >
        <AsterLogo
          className="origin-left transition-transform duration-300"
          markClassName={scrolled ? "size-5" : "size-6"}
        />

        <nav className="hidden items-center gap-0.5 md:flex">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 text-[13px] transition-colors duration-200",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          <Button
            asChild
            variant="ghost"
            className="hidden h-9 rounded-full px-4 text-[13px] text-muted-foreground hover:bg-secondary hover:text-foreground sm:inline-flex"
          >
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button
            asChild
            className="hidden h-9 rounded-full bg-foreground px-4 text-[13px] font-medium text-background hover:bg-foreground/85 sm:inline-flex"
          >
            <Link href="/dashboard">
              Open studio
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
          </Button>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(!open)}
            className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary md:hidden"
          >
            {open ? <XIcon className="size-4" /> : <MenuIcon className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="site-menu" className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default bg-background/80 backdrop-blur-sm"
          />

          <div className="relative flex h-full flex-col justify-between overflow-y-auto px-6 pb-10 pt-24">
            <nav className="flex flex-col">
              {links.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  style={{ animationDelay: `${40 + index * 45}ms` }}
                  className="animate-fade-up group flex items-baseline justify-between border-b border-border/80 py-5"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-code text-[10px] text-muted-foreground/60">
                      0{index + 1}
                    </span>
                    <span className="font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-foreground transition-colors group-hover:text-mint">
                      {link.label}
                    </span>
                  </span>
                  <ArrowUpRightIcon className="size-4 translate-y-0.5 text-muted-foreground transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              ))}
            </nav>

            <div
              className="animate-fade-up mt-10 space-y-3"
              style={{ animationDelay: `${40 + links.length * 45}ms` }}
            >
              <div className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
                <span className="text-[13px] text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </div>
              <Button
                asChild
                variant="ghost"
                className="h-11 w-full rounded-full border border-border text-[13px] text-foreground/80 hover:bg-secondary hover:text-foreground"
              >
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button
                asChild
                className="h-11 w-full rounded-full bg-foreground text-[13px] font-medium text-background hover:bg-foreground/85"
              >
                <Link href="/dashboard">
                  Open studio
                  <ArrowUpRightIcon className="size-3.5" />
                </Link>
              </Button>
              <p className="pt-2 text-center font-code text-[10px] uppercase tracking-[0.18em] text-muted-foreground/60">
                Describe it · Build it · Ship it
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
