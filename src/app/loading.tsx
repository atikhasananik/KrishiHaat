import { Sprout } from "lucide-react";

/**
 * Global route-transition fallback. Lightweight and layout-stable: fixed
 * viewport height, no content jump, and animation only runs when the user
 * has not requested reduced motion.
 */
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background px-4"
    >
      <div className="relative flex size-16 items-center justify-center rounded-2xl bg-primary">
        <Sprout
          aria-hidden
          className="size-8 text-cream"
          strokeWidth={1.8}
        />
        <span
          aria-hidden
          className="absolute -inset-2 rounded-[22px] border-2 border-brand-100 motion-safe:animate-pulse"
        />
      </div>

      <div className="text-center">
        <p className="font-display text-lg leading-none font-bold text-brand-900">
          KrishiHaat
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Loading fresh harvests…
        </p>
      </div>

      <div
        aria-hidden
        className="h-1 w-40 overflow-hidden rounded-full bg-brand-100"
      >
        <div className="h-full w-2/3 rounded-full bg-brand-700 motion-safe:animate-pulse" />
      </div>

      <span className="sr-only">Loading KrishiHaat</span>
    </div>
  );
}
