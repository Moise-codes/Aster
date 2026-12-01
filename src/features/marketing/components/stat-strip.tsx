"use client";

import { useEffect, useRef, useState } from "react";

type Stat = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
};

const StatCell = ({ stat }: { stat: Stat }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;
    let start = 0;
    let observer: IntersectionObserver | null = null;

    const step = (time: number) => {
      if (!start) start = time;
      const progress = Math.min((time - start) / 1100, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(stat.value * eased);
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        frame = requestAnimationFrame(
          reduceMotion ? () => setDisplay(stat.value) : step,
        );
      },
      { rootMargin: "-40px" },
    );

    observer.observe(node);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [stat.value]);

  const formatted = display.toFixed(stat.decimals ?? 0);

  return (
    <div ref={ref} className="bg-background p-5 sm:p-6">
      <p className="font-display text-3xl font-semibold tracking-tight tabular sm:text-4xl">
        {stat.prefix}
        {formatted}
        {stat.suffix}
      </p>
      <p className="mt-2 text-[12px] leading-snug text-muted-foreground">
        {stat.label}
      </p>
    </div>
  );
};

export const StatStrip = ({ stats }: { stats: Stat[] }) => (
  <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-4">
    {stats.map((stat) => (
      <StatCell key={stat.label} stat={stat} />
    ))}
  </div>
);
