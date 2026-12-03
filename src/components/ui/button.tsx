import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium tracking-[-0.01em] transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-out outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-foreground shadow-[inset_0_1px_0_0_oklch(1_0_0/0.35),0_0_0_1px_var(--accent-line),0_8px_30px_-10px_var(--accent)] hover:bg-accent-hover",
        secondary:
          "bg-surface-2 text-foreground shadow-[inset_0_1px_0_0_oklch(1_0_0/0.05)] ring-1 ring-border-strong hover:bg-surface-3",
        inverse: "bg-foreground text-background hover:bg-foreground/90",
        ghost: "text-muted hover:bg-surface-2 hover:text-foreground",
        link: "text-accent-text underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 rounded-full px-3.5 text-[13px]",
        md: "h-10 rounded-full px-5 text-sm",
        lg: "h-12 rounded-full px-6 text-[15px]",
        icon: "size-9 rounded-full",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
