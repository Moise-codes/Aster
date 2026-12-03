"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRightIcon, MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Logo } from "@/components/brand/logo";
import { ThemeMenu, ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { nav, navLeft, navRight } from "@/lib/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const link = "whitespace-nowrap rounded-full px-3 py-2 text-[13.5px] text-muted transition-colors duration-300 ease-out hover:text-foreground focus-visible:text-foreground";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "border-b transition-[background-color,border-color] duration-500 ease-out",
          scrolled ? "border-border bg-overlay backdrop-blur-xl" : "border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto grid h-16 max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6">
          <nav aria-label="Main" className="hidden items-center gap-0.5 md:flex">
            {navLeft.map((item) => (
              <Link key={item.href} href={item.href} className={link}>
                {item.label}
              </Link>
            ))}
          </nav>
          {/* On phones the logo sits left and the menu button right. */}
          <Link href="/" aria-label="Umuhanga home" className="col-start-1 justify-self-start rounded-full md:col-start-2 md:justify-self-center">
            <Logo />
          </Link>

          <div className="col-start-3 flex items-center justify-end gap-0.5">
            <nav aria-label="More" className="hidden items-center gap-0.5 xl:flex">
              {navRight.map((item) => (
                <Link key={item.href} href={item.href} className={link}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <span aria-hidden="true" className="mx-2 hidden h-4 w-px bg-border-strong xl:block" />
            <div className="hidden items-center gap-1 md:flex">
              <ThemeMenu />
              <Link href="/sign-in" className={link}>
                Sign in
              </Link>
              <Button asChild size="sm">
                <Link href="/sign-up">
                  Start free
                  <ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
                </Link>
              </Button>
            </div>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <MenuIcon />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md" />
            <Dialog.Content className="fixed inset-x-3 top-3 z-50 rounded-3xl border border-border-strong bg-surface p-4 shadow-elevated">
              <div className="flex items-center justify-between">
                <Logo />
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" aria-label="Close menu">
                    <XIcon />
                  </Button>
                </Dialog.Close>
              </div>
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <Dialog.Description className="sr-only">Site navigation</Dialog.Description>
              <nav aria-label="Mobile" className="mt-4 flex flex-col">
                {nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-2xl px-3 py-3 text-lg tracking-tight text-foreground hover:bg-surface-2"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-border px-3 py-2">
                <span className="text-sm text-muted">Theme</span>
                <ThemeToggle />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button asChild variant="secondary">
                  <Link href="/sign-in" onClick={() => setOpen(false)}>Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href="/sign-up" onClick={() => setOpen(false)}>Start free</Link>
                </Button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
          </div>
        </div>
      </div>
    </header>
  );
}
