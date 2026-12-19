"use client";

import * as React from "react";
import gsap from "gsap";
import { useReducedMotion } from "motion/react";

/**
 * One-shot scroll reveal (GSAP ScrollTrigger), in the spirit of DESIGN §22:
 * opacity + small translate only, 0.5s, runs once when the block enters the
 * viewport, and is a no-op under prefers-reduced-motion. The leftover
 * transform is cleared on complete so wrappers never affect sticky/layout
 * descendants. Use only where the existing Motion reveals don't already
 * animate the same content — never wrap sticky panels.
 */
export function GsapReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;

  React.useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
