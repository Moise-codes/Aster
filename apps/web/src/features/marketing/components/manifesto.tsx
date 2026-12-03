"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

import { Container } from "@/components/ui/section";

const text =
  "Great software is still made by people. Umuhanga gives you an engineer that reads before it writes, explains before it changes, and always leaves the final call to you.";

/** Highlight words carry the accent once revealed. */
const highlights = new Set(["reads", "explains", "final", "call"]);

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const clean = word.replace(/[.,]/g, "");
  return (
    <motion.span style={{ opacity }} className={highlights.has(clean) ? "serif-accent text-accent-text" : "text-foreground"}>
      {word}{" "}
    </motion.span>
  );
}

/** A statement that lights up word by word as it scrolls through the viewport. */
export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");

  return (
    <section aria-label="Our approach" className="py-20 sm:py-28">
      <Container className="max-w-[980px]">
        <p ref={ref} className="text-title text-3xl leading-[1.18] sm:text-5xl sm:leading-[1.12]">
          {reduce
            ? text
            : words.map((word, i) => (
                <Word key={i} word={word} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
              ))}
        </p>
      </Container>
    </section>
  );
}
