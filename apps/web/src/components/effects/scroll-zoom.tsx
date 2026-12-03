"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A photograph that settles as it scrolls through the viewport: it starts slightly
 * zoomed in and drifts into place, like a camera easing back. Fills its parent.
 */
export function ScrollZoom({
  children,
  className,
  from = 1.18,
  drift = 40,
}: {
  children: ReactNode;
  className?: string;
  /** Scale when the element first enters the viewport. */
  from?: number;
  /** Vertical drift in pixels across the scroll. */
  drift?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.55], [reduce ? 1 : from, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -drift, reduce ? 0 : drift]);

  return (
    <div ref={ref} className={cn("absolute inset-0 overflow-hidden", className)}>
      <motion.div style={{ scale, y }} className="absolute -inset-y-[6%] inset-x-0 will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/** A block that grows from slightly smaller into place as it scrolls in, used for framed cards. */
export function ScrollGrow({ children, className, from = 0.9 }: { children: ReactNode; className?: string; from?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : from, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [reduce ? 1 : 0.4, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [reduce ? 28 : 48, 28]);

  return (
    <motion.div ref={ref} style={{ scale, opacity, borderRadius: radius }} className={cn("will-change-transform", className)}>
      {children}
    </motion.div>
  );
}
