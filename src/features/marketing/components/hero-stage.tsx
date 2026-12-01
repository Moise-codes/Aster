"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

import { ProductWindow } from "@/features/marketing/components/product-window";

/**
 * The product window starts inset and slightly tilted, then flattens and
 * scales to full width as it travels up the viewport — the "broadening"
 * hero motion from the reference sites.
 */
export const HeroStage = () => {
  const ref = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 32%"],
  });

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  const scale = useTransform(progress, [0, 1], [0.86, 1]);
  const rotateX = useTransform(progress, [0, 1], [12, 0]);
  const y = useTransform(progress, [0, 1], [26, 0]);
  const radius = useTransform(progress, [0, 1], [30, 16]);
  const opacity = useTransform(progress, [0, 0.35], [0.55, 1]);

  const animate = isDesktop && !reduce;

  return (
    <div ref={ref} className="relative mx-auto mt-12 max-w-[1120px] sm:mt-16">
      <div
        aria-hidden="true"
        className="absolute inset-x-6 -top-8 bottom-10 rounded-[52px] bg-mint/[0.06] blur-3xl"
      />
      <div className="[perspective:1800px]">
        <motion.div
          className="origin-top overflow-hidden rounded-2xl will-change-transform"
          style={
            animate
              ? {
                  scale,
                  rotateX,
                  y,
                  borderRadius: radius,
                  opacity,
                  transformStyle: "preserve-3d",
                }
              : undefined
          }
        >
          <ProductWindow />
        </motion.div>
      </div>
    </div>
  );
};
