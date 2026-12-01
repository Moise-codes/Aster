"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

const words = ["software.", "web apps.", "new products."];

export const TypewriterWord = () => {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(words[0]);

  useEffect(() => {
    if (reduceMotion) return;

    let timeout = 0;
    let index = 0;
    let current = words[0];
    let deleting = true;

    const step = () => {
      const target = words[index];

      if (deleting) {
        current = current.slice(0, -1);
        setValue(current);
        if (!current) {
          deleting = false;
          index = (index + 1) % words.length;
        }
        timeout = window.setTimeout(step, current ? 36 : 130);
        return;
      }

      current = target.slice(0, current.length + 1);
      setValue(current);
      if (current === target) {
        deleting = true;
        timeout = window.setTimeout(step, 1500);
        return;
      }
      timeout = window.setTimeout(step, 76);
    };

    timeout = window.setTimeout(step, 1600);
    return () => window.clearTimeout(timeout);
  }, [reduceMotion]);

  return (
    <span className="relative inline-grid align-baseline whitespace-nowrap font-editorial font-normal tracking-[-0.02em] text-mint">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        new products.
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {value}
        <span className="ml-0.5 inline-block h-[0.8em] w-[1px] translate-y-[0.08em] animate-caret bg-mint" />
      </span>
      <span className="sr-only">software.</span>
    </span>
  );
};
