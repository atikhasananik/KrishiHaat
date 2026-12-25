"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { HeroBackgroundSlider } from "./HeroBackgroundSlider";
import { HeroContent } from "./HeroContent";
import { HeroForegroundImage } from "./HeroForegroundImage";
import { HeroSliderControls } from "./HeroSliderControls";
import { HERO_AUTOPLAY_MS, HERO_SLIDES } from "./slides";

const TOTAL = HERO_SLIDES.length;

/**
 * Hero slider orchestrator (DESIGN-DIRECTION §8, register C13).
 * One active-index state drives background, foreground, and controls so the
 * layers can never show mismatched slides.
 */
export function HeroSection() {
  const t = useTranslations("home");
  const reduceMotion = useReducedMotion() ?? false;
  const [activeIndex, setActiveIndex] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);

  const isAutoplaying =
    !userPaused && !hovered && !focusWithin && !reduceMotion;

  const selectSlide = useCallback((index: number) => {
    setActiveIndex(index);
    setCycle((c) => c + 1);
  }, []);

  useEffect(() => {
    if (!isAutoplaying) return;
    const id = setTimeout(
      () => selectSlide((activeIndex + 1) % TOTAL),
      HERO_AUTOPLAY_MS,
    );
    return () => clearTimeout(id);
  }, [isAutoplaying, activeIndex, cycle, selectSlide]);

  // Restart the progress cycle whenever autoplay resumes (pause toggled off,
  // hover/focus released) so bar and timer stay in sync.
  const wasAutoplaying = useRef(isAutoplaying);
  useEffect(() => {
    if (isAutoplaying && !wasAutoplaying.current) {
      setCycle((c) => c + 1);
    }
    wasAutoplaying.current = isAutoplaying;
  }, [isAutoplaying]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("harvestPhotography")}
      className="relative isolate overflow-hidden bg-brand-950 text-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocusWithin(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocusWithin(false);
        }
      }}
    >
      <HeroBackgroundSlider
        slides={HERO_SLIDES}
        activeIndex={activeIndex}
        reduceMotion={reduceMotion}
      />
      {/* Readability scrims (functional gradients — DESIGN-DIRECTION §22 exception C13) */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-brand-950/75 via-brand-950/40 to-brand-950/10"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-950/60 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-10 pb-24 sm:pt-12 md:px-6 lg:flex lg:min-h-[720px] lg:items-center lg:py-24 xl:px-8">
        <div className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <HeroContent
              slide={HERO_SLIDES[activeIndex]}
              reduceMotion={reduceMotion}
            />
          </div>
          <div className="lg:col-span-5">
            <HeroForegroundImage
              slides={HERO_SLIDES}
              activeIndex={activeIndex}
              reduceMotion={reduceMotion}
            />
          </div>
        </div>
      </div>

      <div className="absolute right-4 bottom-5 z-20 md:right-6 xl:right-8">
        <HeroSliderControls
          activeIndex={activeIndex}
          total={TOTAL}
          cycle={cycle}
          isAutoplaying={isAutoplaying}
          userPaused={userPaused}
          reduceMotion={reduceMotion}
          onPrevious={() => selectSlide((activeIndex - 1 + TOTAL) % TOTAL)}
          onNext={() => selectSlide((activeIndex + 1) % TOTAL)}
          onGoTo={selectSlide}
          onTogglePause={() => setUserPaused((p) => !p)}
        />
      </div>
    </section>
  );
}
