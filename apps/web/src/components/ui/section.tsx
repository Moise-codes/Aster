import type { ComponentProps, ReactNode } from "react";

import { Reveal } from "@/components/effects/reveal";
import { cn } from "@/lib/utils";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1200px] px-4 sm:px-6", className)} {...props} />;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Eyebrow(_props: { children: ReactNode; className?: string }) {
  // Section labels were removed from the design; kept as a no-op so call sites stay simple.
  return null;
}

export function SectionHeading({
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-2xl items-center text-center" : "max-w-xl items-start",
        className,
      )}
    >
      <Reveal variant="text">
        <h2 className="text-title text-gradient text-4xl sm:text-5xl">{title}</h2>
      </Reveal>
      {description && <p className="text-pretty text-base leading-relaxed text-muted sm:text-lg">{description}</p>}
    </div>
  );
}
