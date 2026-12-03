"use client";

import { FolderKanbanIcon, MapIcon, MessageSquareIcon, Settings2Icon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/brand/logo";
import { UserMenu } from "@/features/app/components/user-menu";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Projects", icon: FolderKanbanIcon },
  { href: "/settings", label: "Settings", icon: Settings2Icon },
];

const resources = [
  { href: "/roadmap", label: "Roadmap", icon: MapIcon },
  { href: "/contact?topic=feedback", label: "Send feedback", icon: MessageSquareIcon },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-surface/50 p-3 md:flex">
        <Link href="/dashboard" className="px-2 py-2">
          <Logo />
        </Link>
        <nav aria-label="App" className="mt-6 flex flex-col gap-0.5">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] transition-colors",
                  active ? "bg-surface-3 text-foreground" : "text-muted hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <Icon className={cn("size-4", active && "text-accent-text")} />
                {label}
              </Link>
            );
          })}
        </nav>
        <p className="text-eyebrow mt-8 px-2.5 text-[10px] text-faint">Resources</p>
        <nav aria-label="Resources" className="mt-2 flex flex-col gap-0.5">
          {resources.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] text-muted transition-colors hover:bg-surface-2 hover:text-foreground">
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-3">
          <div className="rounded-xl border border-accent-line bg-accent-soft p-3 text-[12.5px] leading-relaxed text-muted">
            <span className="font-medium text-foreground">{site.stage}.</span> Projects are saved in this browser until
            accounts launch.
          </div>
          <UserMenu />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-overlay px-4 backdrop-blur-xl md:hidden">
          <Link href="/dashboard"><Logo /></Link>
          <div className="flex items-center gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} aria-label={label} className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-foreground">
                <Icon className="size-4" />
              </Link>
            ))}
            <UserMenu compact />
          </div>
        </header>
        <main id="main" className="flex-1">{children}</main>
      </div>
    </div>
  );
}
