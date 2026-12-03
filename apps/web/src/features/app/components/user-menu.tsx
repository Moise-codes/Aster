"use client";

import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { HomeIcon, LogOutIcon, Settings2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { signOut } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useSession } from "@/stores/session";

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[12px] font-semibold text-accent-foreground", className)}>
      {initials || "U"}
    </span>
  );
}

export const menuItem =
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted outline-none data-[highlighted]:bg-surface-3 data-[highlighted]:text-foreground [&_svg]:size-4";
export const menuContent =
  "z-50 min-w-56 rounded-xl border border-border-strong bg-surface p-1.5 shadow-elevated";

export function UserMenu({ compact = false }: { compact?: boolean }) {
  const { user, setUser } = useSession();
  const router = useRouter();
  if (!user) return null;

  return (
    <Dropdown.Root>
      <Dropdown.Trigger
        className={cn(
          "flex items-center gap-2.5 rounded-xl text-left outline-none transition-colors hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring",
          compact ? "p-1" : "w-full p-2",
        )}
        aria-label="Account menu"
      >
        <Avatar name={user.name} />
        {!compact && (
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-medium text-foreground">{user.name}</span>
            <span className="truncate text-[11.5px] text-subtle">{user.email}</span>
          </span>
        )}
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content align="end" sideOffset={8} className={menuContent}>
          <div className="px-2.5 py-2">
            <p className="truncate text-[13px] text-foreground">{user.name}</p>
            <p className="truncate text-[11.5px] text-subtle">{user.email}</p>
          </div>
          <Dropdown.Separator className="my-1 h-px bg-border" />
          <Dropdown.Item asChild className={menuItem}>
            <Link href="/dashboard"><HomeIcon /> Dashboard</Link>
          </Dropdown.Item>
          <Dropdown.Item asChild className={menuItem}>
            <Link href="/settings"><Settings2Icon /> Settings</Link>
          </Dropdown.Item>
          <Dropdown.Item asChild className={menuItem}>
            <Link href="/">
              <svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6.5 21 16 11.5l9.5 9.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              umuhanga.com
            </Link>
          </Dropdown.Item>
          <Dropdown.Separator className="my-1 h-px bg-border" />
          <Dropdown.Item
            className={menuItem}
            onSelect={async () => {
              await signOut().catch(() => undefined);
              setUser(null);
              router.push("/");
            }}
          >
            <LogOutIcon /> Sign out
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}
