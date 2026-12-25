"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";

/**
 * Lightweight farm-themed 404 illustration: a sprout in a field beside a
 * harvest basket and a small "404" signpost. The two floating leaves use a
 * gentle Motion loop that is disabled under prefers-reduced-motion.
 *
 * All colour comes from theme-aware Tailwind token classes (fill and stroke
 * utilities), so the illustration stays legible in both Light and Dark mode.
 */
export function NotFoundIllustration({ className }: { className?: string }) {
  const t = useTranslations("system");
  const reduceMotion = useReducedMotion() ?? false;

  const leafFloat = reduceMotion
    ? undefined
    : { y: [0, -7, 0], rotate: [0, 5, 0] };
  const leafFloatReverse = reduceMotion
    ? undefined
    : { y: [0, 6, 0], rotate: [0, -4, 0] };

  return (
    <svg
      viewBox="0 0 360 280"
      role="img"
      aria-label={t("notFoundIllustrationAlt")}
      className={className}
    >
      {/* Warm ground disc */}
      <circle cx="180" cy="140" r="122" className="fill-brand-100" />
      <circle cx="180" cy="140" r="92" className="fill-background" />

      {/* Sun / harvest accent */}
      <circle
        cx="266"
        cy="70"
        r="18"
        className="fill-harvest"
        opacity="0.85"
      />

      {/* Field rows */}
      <path
        d="M62 238c38-16 76-22 118-22s80 6 118 22"
        fill="none"
        className="stroke-line"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M86 252c30-11 60-15 94-15s64 4 94 15"
        fill="none"
        className="stroke-line"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Soil mound */}
      <ellipse cx="180" cy="232" rx="86" ry="14" className="fill-sand" />

      {/* Sprout */}
      <g>
        <path
          d="M180 226v-58"
          fill="none"
          className="stroke-brand-700"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M180 186c-22-4-34-19-36-38 20 1 35 13 36 38Z"
          className="fill-leaf"
        />
        <path
          d="M180 168c20-3 31-16 33-34-18 1-31 12-33 34Z"
          className="fill-brand-900"
        />
        <path
          d="M180 204c-15-2-25-12-27-26 15 1 25 9 27 26Z"
          className="fill-brand-700"
          opacity="0.9"
        />
      </g>

      {/* Harvest basket */}
      <g transform="translate(244 190)">
        <path
          d="M4 16h54l-6 30H10L4 16Z"
          className="fill-harvest"
          opacity="0.9"
        />
        <path
          d="M4 16h54"
          className="stroke-warning"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M18 16c0-14 6-22 13-22s13 8 13 22"
          fill="none"
          className="stroke-brand-900"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M16 24v18M28 24v18M40 24v18M52 24v18"
          className="stroke-cream"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.75"
        />
      </g>

      {/* 404 signpost */}
      <g transform="translate(76 168)">
        <rect
          x="17"
          y="26"
          width="8"
          height="48"
          rx="4"
          className="fill-brand-900"
        />
        <rect
          x="0"
          y="0"
          width="42"
          height="30"
          rx="8"
          className="fill-card stroke-line"
          strokeWidth="2"
        />
        <text
          x="21"
          y="21"
          textAnchor="middle"
          fontFamily="Sora, DM Sans, sans-serif"
          fontSize="15"
          fontWeight="700"
          className="fill-brand-900"
        >
          404
        </text>
      </g>

      {/* Floating leaves */}
      <motion.g
        animate={leafFloat}
        transition={
          reduceMotion
            ? undefined
            : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ transformOrigin: "90px 110px" }}
      >
        <path
          d="M84 104c-14-2-22-12-23-25 13 1 22 9 23 25Z"
          className="fill-leaf"
        />
        <path
          d="M92 112c11-1 18-8 20-19-11 1-18 7-20 19Z"
          className="fill-brand-700"
        />
      </motion.g>

      <motion.g
        animate={leafFloatReverse}
        transition={
          reduceMotion
            ? undefined
            : { duration: 6.5, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ transformOrigin: "292px 140px" }}
      >
        <path
          d="M286 136c-12-2-19-10-20-21 11 1 19 8 20 21Z"
          className="fill-brand-900"
        />
        <path
          d="M294 144c10-1 16-8 18-17-10 1-16 6-18 17Z"
          className="fill-leaf"
        />
      </motion.g>
    </svg>
  );
}
