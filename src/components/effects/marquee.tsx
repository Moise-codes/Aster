import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** An infinite horizontal loop. Content is duplicated once and hidden from assistive tech. */
export function Marquee({
  children,
  duration = 40,
  gap = 48,
  className,
}: {
  children: ReactNode;
  duration?: number;
  gap?: number;
  className?: string;
}) {
  const style = { "--marquee-duration": `${duration}s`, "--marquee-gap": `${gap}px`, gap } as CSSProperties;
  return (
    <div className={cn("mask-fade-x group flex overflow-hidden", className)}>
      <div className="flex w-max animate-marquee items-center group-hover:[animation-play-state:paused]" style={style}>
        <div className="flex items-center" style={{ gap }}>{children}</div>
        <div className="flex items-center" style={{ gap }} aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}
