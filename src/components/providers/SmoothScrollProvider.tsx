"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

/**
 * App-wide smooth scrolling (Lenis) driven by GSAP's ticker, synced with
 * ScrollTrigger — the official Lenis + GSAP integration pattern.
 *
 * - Exactly one Lenis instance for the whole app (this provider, mounted
 *   once in the root layout); cleanup removes the ticker callback and
 *   destroys the instance.
 * - `prefers-reduced-motion`: Lenis is never created and scroll-triggered
 *   reveals stay static (native scrolling).
 * - Native scroll position is preserved (no transform wrapper), so the
 *   sticky navbar, dialogs, and `data-lenis-prevent` nested scrollers
 *   (chat lists, sidebars, sheets) keep working.
 * - Route changes reset to the top (except back/forward, which keeps the
 *   browser-restored scroll position).
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion() ?? false;
  const lenisRef = React.useRef<Lenis | null>(null);
  const isFirstPathnameRef = React.useRef(true);
  const isPopNavigationRef = React.useRef(false);

  React.useEffect(() => {
    if (reduceMotion) return;

    const lenis = new Lenis({
      anchors: { offset: -64 },
    });
    lenisRef.current = lenis;

    const unsubScroll = lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const onPopState = () => {
      isPopNavigationRef.current = true;
    };
    window.addEventListener("popstate", onPopState);

    return () => {
      window.removeEventListener("popstate", onPopState);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(1000, 16);
      unsubScroll();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion]);

  React.useEffect(() => {
    if (isFirstPathnameRef.current) {
      isFirstPathnameRef.current = false;
      return;
    }
    if (isPopNavigationRef.current) {
      // Back/forward: keep the browser-restored scroll position.
      isPopNavigationRef.current = false;
      ScrollTrigger.refresh();
      return;
    }
    lenisRef.current?.scrollTo(0, { immediate: true });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname]);

  return <>{children}</>;
}
