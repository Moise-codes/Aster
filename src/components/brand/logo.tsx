import { cn } from "@/lib/utils";

/**
 * The Umuhanga mark: three nested peaks.
 * Rwanda's thousand hills, the zigzag of Imigongo art, and the climb
 * toward mastery that the word "umuhanga" names. The top peak carries
 * the accent; the lower two are drawn in the current text color.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
    >
      <rect x="0.5" y="0.5" width="31" height="31" rx="9" className="fill-surface-2 stroke-border-strong" />
      <path d="M8 23.5 16 15.5l8 8" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 18.5 16 10.5l8 8" stroke="currentColor" strokeOpacity="0.7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.5 10 16 5.5l4.5 4.5" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-foreground", className)}>
      <LogoMark />
      {showWordmark && (
        <span className="text-[17px] font-semibold tracking-[-0.04em]">umuhanga</span>
      )}
    </span>
  );
}
