import Link from "next/link";

import { cn } from "@/lib/utils";

const PETAL =
  "M12 1.5C15.7 5.1 17.2 8.9 15.4 11.3C14.4 12.6 13.3 13.2 12 13.2C10.7 13.2 9.6 12.6 8.6 11.3C6.8 8.9 8.3 5.1 12 1.5Z";

export const AsterMark = ({
  className,
  accent = "#8CF0A6",
}: {
  className?: string;
  accent?: string;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={cn("size-6", className)}
  >
    <g transform="rotate(-6 12 12)">
      <path d={PETAL} fill="currentColor" />
      <path d={PETAL} fill={accent} transform="rotate(90 12 12)" />
      <path d={PETAL} fill="currentColor" transform="rotate(180 12 12)" />
      <path d={PETAL} fill="currentColor" transform="rotate(270 12 12)" />
    </g>
    <circle cx="12" cy="12" r="1.35" fill="var(--background)" />
  </svg>
);

export const AsterLogo = ({
  href = "/",
  className,
  markClassName,
  wordClassName,
  showWordmark = true,
}: {
  href?: string;
  className?: string;
  markClassName?: string;
  wordClassName?: string;
  showWordmark?: boolean;
}) => (
  <Link
    href={href}
    aria-label="Aster home"
    className={cn(
      "group inline-flex items-center gap-2.5 text-foreground",
      className,
    )}
  >
    <AsterMark
      className={cn(
        "size-6 transition-transform duration-500 group-hover:rotate-90",
        markClassName,
      )}
    />
    {showWordmark && (
      <span
        className={cn(
          "font-display text-[17px] font-bold uppercase leading-none tracking-[0.14em]",
          wordClassName,
        )}
      >
        Aster
      </span>
    )}
  </Link>
);

export const AsterBadge = ({ className }: { className?: string }) => (
  <span
    className={cn(
      "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium tracking-wide text-muted-foreground",
      className,
    )}
  >
    <span className="relative flex size-1.5">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-60" />
      <span className="relative inline-flex size-1.5 rounded-full bg-mint" />
    </span>
    AI-native code studio
  </span>
);
