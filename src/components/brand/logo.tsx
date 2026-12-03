import { cn } from "@/lib/utils";

/**
 * The Umuhanga mark: three nested peaks.
 * Rwanda's thousand hills, the zigzag of Imigongo art, and the climb toward
 * mastery that the word "umuhanga" names. The summit carries the accent;
 * the hills below are drawn in the current text color.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={cn("size-7 shrink-0", className)}>
      <path d="M5 28.5 16 17.5l11 11" stroke="currentColor" strokeOpacity="0.38" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.5 21 16 11.5l9.5 9.5" stroke="currentColor" strokeOpacity="0.75" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 11.5 16 5.5l6 6" stroke="var(--accent)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, showWordmark = true }: { className?: string; showWordmark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-foreground", className)}>
      <LogoMark />
      {showWordmark && <span className="text-[17px] font-semibold tracking-[-0.04em]">umuhanga</span>}
    </span>
  );
}
