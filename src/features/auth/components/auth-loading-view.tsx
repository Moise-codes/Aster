import { AsterMark } from "@/components/brand";

export const AuthLoadingView = () => {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-grid opacity-20 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black,transparent)]"
      />
      <div className="relative flex flex-col items-center">
        <AsterMark className="size-10 animate-pulse-soft" />
        <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Preparing your studio
        </p>
        <div className="mt-4 h-0.5 w-28 overflow-hidden rounded-full bg-white/[0.06]">
          <div className="h-full w-1/2 animate-shimmer rounded-full bg-gradient-to-r from-transparent via-mint to-transparent" />
        </div>
      </div>
    </div>
  );
};
