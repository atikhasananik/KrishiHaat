"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { HERO_AUTOPLAY_MS } from "./slides";

const controlButtonClassName =
  "size-11 shrink-0 rounded-full border border-white/35 bg-brand-950/40 text-white backdrop-blur-sm hover:bg-brand-950/60";

export function HeroSliderControls({
  activeIndex,
  total,
  cycle,
  isAutoplaying,
  userPaused,
  reduceMotion,
  onPrevious,
  onNext,
  onGoTo,
  onTogglePause,
}: {
  activeIndex: number;
  total: number;
  cycle: number;
  isAutoplaying: boolean;
  userPaused: boolean;
  reduceMotion: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onGoTo: (index: number) => void;
  onTogglePause: () => void;
}) {
  const t = useTranslations("home");
  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onPrevious}
        aria-label={t("previousSlide")}
        className={controlButtonClassName}
      >
        <ChevronLeft aria-hidden className="size-5" />
      </Button>

      <div className="flex items-center gap-2" role="group" aria-label={t("chooseSlide")}>
        {Array.from({ length: total }, (_, i) => {
          const state =
            i < activeIndex ? "done" : i === activeIndex ? "active" : "todo";
          return (
            <button
              key={i}
              type="button"
              onClick={() => onGoTo(i)}
              aria-label={t("goToSlide", { number: i + 1 })}
              aria-current={state === "active" ? "true" : undefined}
              className="flex h-11 items-center rounded-md focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none"
            >
              <span className="block h-0.5 w-8 overflow-hidden rounded-full bg-white/30 sm:w-14">
                {state === "done" ? (
                  <span className="block h-full w-full origin-left scale-x-100 bg-white/60" />
                ) : state === "active" ? (
                  reduceMotion ? (
                    <span className="block h-full w-full bg-white" />
                  ) : (
                    <span
                      key={cycle}
                      className="hero-progress-fill block h-full w-full bg-white"
                      style={{
                        animationDuration: `${HERO_AUTOPLAY_MS}ms`,
                        animationPlayState: isAutoplaying
                          ? "running"
                          : "paused",
                      }}
                    />
                  )
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <span
        aria-hidden
        className="hidden text-sm font-medium tracking-wide text-white/85 tabular-nums min-[400px]:block"
      >
        {String(activeIndex + 1).padStart(2, "0")} /{" "}
        {String(total).padStart(2, "0")}
      </span>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onNext}
        aria-label={t("nextSlide")}
        className={controlButtonClassName}
      >
        <ChevronRight aria-hidden className="size-5" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onTogglePause}
        aria-pressed={userPaused}
        aria-label={
          userPaused ? t("playSlideshow") : t("pauseSlideshow")
        }
        className={cn(controlButtonClassName, "hidden sm:inline-flex")}
      >
        {userPaused ? (
          <Play aria-hidden className="size-4" />
        ) : (
          <Pause aria-hidden className="size-4" />
        )}
      </Button>
    </div>
  );
}
