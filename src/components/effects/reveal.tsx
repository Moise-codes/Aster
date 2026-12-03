"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Fades and lifts its children in the first time they scroll into view.
 * Pure CSS transitions toggled by an IntersectionObserver: content is fully
 * visible without JavaScript (the hidden state only applies under `.js`).
 */
export function Reveal({ delay = 0, className, style, children, ...props }: ComponentProps<"div"> & { delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("reveal", className)} style={{ transitionDelay: delay ? `${delay}s` : undefined, ...style }} {...props}>
      {children}
    </div>
  );
}
