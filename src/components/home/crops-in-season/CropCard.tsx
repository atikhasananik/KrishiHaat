"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import type { SeasonalCrop } from "./crop-types";

export function CropCard({
  crop,
  index,
}: {
  crop: SeasonalCrop;
  index: number;
}) {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : (index % 4) * 0.06,
        ease: "easeOut",
      }}
      className="h-full"
    >
      <Link
        href={crop.href}
        className="group block h-full overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-brand-700/40 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
      >
        <div className="relative h-24 w-full overflow-hidden bg-sand sm:h-28">
          <Image
            src={crop.image}
            alt={crop.alt}
            fill
            sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        </div>
        <span className="block px-3.5 py-3">
          <span className="block truncate text-sm font-semibold text-ink sm:text-base">
            {crop.name}
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground sm:text-xs">
            {crop.harvestPeriod
              ? `${crop.category} · ${crop.harvestPeriod}`
              : crop.category}
          </span>
        </span>
      </Link>
    </motion.li>
  );
}
