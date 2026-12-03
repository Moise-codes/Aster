"use client";

import * as Dropdown from "@radix-ui/react-dropdown-menu";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

type Choice = "dark" | "light" | "system";
const KEY = "umuhanga-theme";
const listeners = new Set<() => void>();

function read(): Choice {
  try {
    return (localStorage.getItem(KEY) as Choice | null) ?? "dark";
  } catch {
    return "dark";
  }
}

function apply(choice: Choice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    /* storage unavailable: theme still applies for this visit */
  }
  const resolved =
    choice === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : choice;
  document.documentElement.dataset.theme = resolved;
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const options: { value: Choice; label: string; icon: typeof SunIcon }[] = [
  { value: "light", label: "Light theme", icon: SunIcon },
  { value: "dark", label: "Dark theme", icon: MoonIcon },
  { value: "system", label: "System theme", icon: MonitorIcon },
];

export function ThemeToggle({ className }: { className?: string }) {
  const current = useSyncExternalStore(subscribe, read, () => "dark" as Choice);

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn("inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-0.5", className)}
    >
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={current === value}
          aria-label={label}
          onClick={() => apply(value)}
          className={cn(
            "flex size-7 items-center justify-center rounded-full text-subtle transition-colors hover:text-foreground",
            current === value && "bg-surface-3 text-foreground",
          )}
        >
          <Icon className="size-3.5" />
        </button>
      ))}
    </div>
  );
}

/** Compact navbar control: one icon button that opens Light / Dark / System. */
export function ThemeMenu({ className }: { className?: string }) {
  const current = useSyncExternalStore(subscribe, read, () => "dark" as Choice);
  const CurrentIcon = current === "light" ? SunIcon : current === "system" ? MonitorIcon : MoonIcon;

  return (
    <Dropdown.Root>
      <Dropdown.Trigger
        aria-label="Change theme"
        className={cn(
          "flex size-9 items-center justify-center rounded-full text-muted outline-none transition-colors duration-300 ease-out hover:text-foreground/90 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:text-foreground",
          className,
        )}
      >
        <CurrentIcon className="size-4" />
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          align="end"
          sideOffset={8}
          className="z-[60] min-w-40 rounded-xl border border-border-strong bg-surface p-1.5 shadow-elevated"
        >
          {options.map(({ value, label, icon: Icon }) => (
            <Dropdown.Item
              key={value}
              onSelect={() => apply(value)}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-muted outline-none data-[highlighted]:bg-surface-3 data-[highlighted]:text-foreground"
            >
              <Icon className="size-4" />
              {label.replace(" theme", "")}
              {current === value && <CheckIcon className="ml-auto size-3.5 text-accent-text" />}
            </Dropdown.Item>
          ))}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}
