"use client";

import { useEffect, useRef, type ComponentProps } from "react";

import { cn } from "@/lib/utils";

type Tag = "div" | "ol" | "ul" | "dl" | "tbody" | "section";

/**
 * Animates its children the first time they scroll into view.
 * `fade` (default) lifts the block out of a blur; `text` sweeps a heading in left to right;
 * `stagger` brings each direct child in one after another.
 * Pure CSS transitions toggled by an IntersectionObserver: content is fully
 * visible without JavaScript (the hidden state only applies under `.js`).
 */
/** Adds `is-visible` to the element the first time it scrolls into view. */
export function useRevealOnView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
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
  return ref;
}

export function Reveal({
  as = "div",
  delay = 0,
  variant = "fade",
  className,
  style,
  children,
  ...props
}: ComponentProps<"div"> & { as?: Tag; delay?: number; variant?: "fade" | "text" | "stagger" }) {
  const ref = useRevealOnView<HTMLElement>();
  const Comp = as as "div";
  return (
    <Comp
      ref={ref as React.Ref<HTMLDivElement>}
      className={cn(variant === "fade" ? "reveal" : variant === "text" ? "reveal-text" : "stagger", className)}
      style={{ transitionDelay: delay ? `${delay}s` : undefined, ...style }}
      {...props}
    >
      {children}
    </Comp>
  );
}
