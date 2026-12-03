"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/** The giant wordmark above the footer: it rises out of the page edge and opens up as you reach the end. */
export function WordmarkRise({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? "18%" : "60%", "18%"]);
  const letterSpacing = useTransform(scrollYProgress, [0, 1], [reduce ? "-0.07em" : "-0.1em", "-0.07em"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [reduce ? 1 : 0, 1]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none mt-16 select-none overflow-hidden sm:mt-24">
      <motion.p
        style={{ y, letterSpacing, opacity }}
        className="bg-[linear-gradient(to_bottom,color-mix(in_oklch,var(--foreground)_12%,transparent),transparent_85%)] bg-clip-text text-center text-[22vw] font-semibold leading-none text-transparent"
      >
        {text}
      </motion.p>
    </div>
  );
}
