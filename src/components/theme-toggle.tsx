"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { MoonIcon, SunIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const subscribeToNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * next-themes owns the `dark` class on <html>. The mounted guard keeps theme
 * state out of the server-rendered attributes until the saved theme is known.
 */
export const ThemeToggle = ({
  className,
  label = false,
}: {
  className?: string;
  label?: boolean;
}) => {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    getClientSnapshot,
    getServerSnapshot,
  );

  const changeTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const currentTheme = document.documentElement.classList.contains("dark")
      ? "dark"
      : "light";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (document.startViewTransition && !reduceMotion) {
      const bounds = event.currentTarget.getBoundingClientRect();
      root.style.setProperty("--theme-origin-x", `${bounds.left + bounds.width / 2}px`);
      root.style.setProperty("--theme-origin-y", `${bounds.top + bounds.height / 2}px`);

      try {
        const transition = document.startViewTransition(() =>
          flushSync(() => setTheme(nextTheme)),
        );
        const clearOrigin = () => {
          root.style.removeProperty("--theme-origin-x");
          root.style.removeProperty("--theme-origin-y");
        };
        void transition.finished.then(clearOrigin, clearOrigin);
        return;
      } catch {
        root.style.removeProperty("--theme-origin-x");
        root.style.removeProperty("--theme-origin-y");
      }
    }

    setTheme(nextTheme);
  };

  const targetTheme = mounted && resolvedTheme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label={mounted ? `Switch to ${targetTheme} mode` : "Toggle color theme"}
      aria-pressed={mounted && resolvedTheme === "dark"}
      title={mounted ? `Switch to ${targetTheme} mode` : "Toggle color theme"}
      onClick={changeTheme}
      className={cn(
        "group inline-flex size-9 items-center justify-center gap-2 rounded-full border border-border/80 bg-background/75 text-muted-foreground shadow-sm transition-[background-color,border-color,color,box-shadow,transform] duration-200 hover:border-foreground/20 hover:bg-secondary hover:text-foreground hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
        label && "h-9 w-auto px-3.5 text-[12px]",
        className,
      )}
    >
      <span className="relative flex size-4 items-center justify-center">
        <SunIcon className="size-4 rotate-90 scale-0 opacity-0 transition-all duration-300 ease-out dark:rotate-0 dark:scale-100 dark:opacity-100 motion-reduce:transition-none" />
        <MoonIcon className="absolute size-4 rotate-0 scale-100 opacity-100 transition-all duration-300 ease-out dark:-rotate-90 dark:scale-0 dark:opacity-0 motion-reduce:transition-none" />
      </span>
      {label && <span>{mounted ? (targetTheme === "dark" ? "Dark" : "Light") : "Theme"}</span>}
    </button>
  );
};
