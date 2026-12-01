"use client";

import { useEffect, useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, QuoteIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const testimonials = [
  {
    quote:
      "Aster replaced three tools and a week of setup. Our design team now ships internal tools without waiting on engineering.",
    name: "Mara Chen",
    role: "Head of Product, Northwind",
    initials: "MC",
    metric: "4.1×",
    metricLabel: "faster to first demo",
  },
  {
    quote:
      "The agent actually runs the build and fixes its own mistakes. It feels like pairing with a very patient senior engineer.",
    name: "Diego Ramos",
    role: "CTO, Lattice",
    initials: "DR",
    metric: "−62%",
    metricLabel: "time to first deploy",
  },
  {
    quote:
      "We imported a half-finished repo on a Monday and shipped the rewrite on Thursday. Nothing about our stack changed.",
    name: "Priya Raman",
    role: "Engineering Lead, Monument",
    initials: "PR",
    metric: "9 days",
    metricLabel: "saved per feature",
  },
  {
    quote:
      "The diff review is the part nobody talks about. Being able to read every change before it lands is why we trust it.",
    name: "Tomas Lindqvist",
    role: "Founder, Cobalt",
    initials: "TL",
    metric: "100%",
    metricLabel: "reviewable edits",
  },
];

export const Testimonials = () => {
  const [rawIndex, setRawIndex] = useState(0);
  const [perView, setPerView] = useState(1);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setPerView(query.matches ? 2 : 1);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const maxIndex = Math.max(0, testimonials.length - perView);
  // Clamping at render keeps the track in range when the viewport widens,
  // without an effect writing state back.
  const index = Math.min(rawIndex, maxIndex);
  const go = (next: number) => setRawIndex(Math.min(Math.max(next, 0), maxIndex));

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="What builders say"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          go(index + 1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          go(index - 1);
        }
      }}
    >
      <div className="-mx-2 overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${index * (100 / perView)}%)` }}
        >
          {testimonials.map((testimonial, itemIndex) => (
            <div
              key={testimonial.name}
              className="shrink-0 px-2"
              style={{ flexBasis: `${100 / perView}%` }}
              aria-hidden={itemIndex < index || itemIndex >= index + perView}
            >
              <figure className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/20 sm:p-7">
                <div>
                  <QuoteIcon className="size-4 text-mint/60" />
                  <blockquote className="mt-4 text-[15px] leading-relaxed text-foreground/85 sm:text-base">
                    {testimonial.quote}
                  </blockquote>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-8 items-center justify-center rounded-full border border-border bg-secondary text-[10px] font-medium tracking-wide text-foreground/70">
                      {testimonial.initials}
                    </span>
                    <div>
                      <figcaption className="text-[12.5px] font-medium leading-tight">
                        {testimonial.name}
                      </figcaption>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-lg font-semibold tabular text-mint">
                      {testimonial.metric}
                    </span>
                    <span className="max-w-[92px] text-[10px] leading-tight text-muted-foreground">
                      {testimonial.metricLabel}
                    </span>
                  </div>
                </div>
              </figure>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: maxIndex + 1 }).map((_, dot) => (
            <button
              key={dot}
              type="button"
              aria-label={`Go to testimonial ${dot + 1}`}
              aria-current={dot === index ? "true" : undefined}
              onClick={() => go(dot)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                dot === index
                  ? "w-6 bg-foreground"
                  : "w-1.5 bg-foreground/20 hover:bg-foreground/40",
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-1 font-code text-[10px] text-muted-foreground tabular">
            0{index + 1} / 0{maxIndex + 1}
          </span>
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowLeftIcon className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => go(index + 1)}
            disabled={index === maxIndex}
            className="flex size-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
          >
            <ArrowRightIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
