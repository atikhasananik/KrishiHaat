"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Lightweight farm-themed 404 illustration: a sprout in a field beside a
 * harvest basket and a small "404" signpost. The two floating leaves use a
 * gentle Motion loop that is disabled under prefers-reduced-motion.
 */
export function NotFoundIllustration({ className }: { className?: string }) {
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
      aria-label="A young sprout growing in a field beside a harvest basket and a small 404 signpost"
      className={className}
    >
      {/* Warm ground disc */}
      <circle cx="180" cy="140" r="122" fill="#E4F0E6" />
      <circle cx="180" cy="140" r="92" fill="#F7F5EC" />

      {/* Sun / harvest accent */}
      <circle cx="266" cy="70" r="18" fill="#D98E04" opacity="0.85" />

      {/* Field rows */}
      <path
        d="M62 238c38-16 76-22 118-22s80 6 118 22"
        fill="none"
        stroke="#DDE6DC"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M86 252c30-11 60-15 94-15s64 4 94 15"
        fill="none"
        stroke="#DDE6DC"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Soil mound */}
      <ellipse cx="180" cy="232" rx="86" ry="14" fill="#F3ECDC" />

      {/* Sprout */}
      <g>
        <path
          d="M180 226v-58"
          fill="none"
          stroke="#1B7A43"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M180 186c-22-4-34-19-36-38 20 1 35 13 36 38Z"
          fill="#76A94C"
        />
        <path
          d="M180 168c20-3 31-16 33-34-18 1-31 12-33 34Z"
          fill="#174D35"
        />
        <path
          d="M180 204c-15-2-25-12-27-26 15 1 25 9 27 26Z"
          fill="#1B7A43"
          opacity="0.9"
        />
      </g>

      {/* Harvest basket */}
      <g transform="translate(244 190)">
        <path
          d="M4 16h54l-6 30H10L4 16Z"
          fill="#D98E04"
          opacity="0.9"
        />
        <path
          d="M4 16h54"
          stroke="#B57403"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M18 16c0-14 6-22 13-22s13 8 13 22"
          fill="none"
          stroke="#174D35"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M16 24v18M28 24v18M40 24v18M52 24v18"
          stroke="#F7F5EC"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.75"
        />
      </g>

      {/* 404 signpost */}
      <g transform="translate(76 168)">
        <rect x="17" y="26" width="8" height="48" rx="4" fill="#174D35" />
        <rect
          x="0"
          y="0"
          width="42"
          height="30"
          rx="8"
          fill="#FFFFFF"
          stroke="#DDE6DC"
          strokeWidth="2"
        />
        <text
          x="21"
          y="21"
          textAnchor="middle"
          fontFamily="Sora, DM Sans, sans-serif"
          fontSize="15"
          fontWeight="700"
          fill="#174D35"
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
          fill="#76A94C"
        />
        <path
          d="M92 112c11-1 18-8 20-19-11 1-18 7-20 19Z"
          fill="#1B7A43"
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
          fill="#174D35"
        />
        <path
          d="M294 144c10-1 16-8 18-17-10 1-16 6-18 17Z"
          fill="#76A94C"
        />
      </motion.g>
    </svg>
  );
}
