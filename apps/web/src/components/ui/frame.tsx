import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** The four plus-shaped marks that pin a frame's corners, like registration marks on a drawing. */
export function CornerMarks() {
  return (
    <>
      <span aria-hidden="true" className="frame-mark -left-[6px] -top-[6px]" />
      <span aria-hidden="true" className="frame-mark -right-[6px] -top-[6px]" />
      <span aria-hidden="true" className="frame-mark -bottom-[6px] -left-[6px]" />
      <span aria-hidden="true" className="frame-mark -bottom-[6px] -right-[6px]" />
    </>
  );
}

/** A hairline box with corner marks. `bordered={false}` keeps only the marks. */
export function Frame({ className, children, bordered = true, ...props }: ComponentProps<"div"> & { bordered?: boolean }) {
  return (
    <div className={cn("frame-corners", bordered && "border border-border", className)} {...props}>
      <CornerMarks />
      {children}
    </div>
  );
}

/** A short label set in mono caps, used sparingly above section headings. */
export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-subtle", className)}>
      <span aria-hidden="true" className="h-px w-5 bg-accent-line" />
      {children}
    </p>
  );
}
