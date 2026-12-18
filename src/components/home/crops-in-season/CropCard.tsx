"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { CalendarDays, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SeasonalCrop } from "./crop-types";

function CropCardImage({ crop }: { crop: SeasonalCrop }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden">
      <Image
        src={crop.image}
        alt={crop.alt}
        fill
        sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, calc(100vw - 32px)"
        className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
      />
      {crop.status ? (
        <span
          className={
            crop.status === "preorder-open"
              ? "absolute top-3 left-3 rounded-full bg-leaf px-2.5 py-1 text-xs font-semibold text-ink"
              : "absolute top-3 left-3 rounded-full bg-sand px-2.5 py-1 text-xs font-semibold text-ink/80 ring-1 ring-line"
          }
        >
          {crop.status === "preorder-open"
            ? "Available for pre-order"
            : "Coming soon"}
        </span>
      ) : null}
    </div>
  );
}

function CropHarvestInfo({ crop }: { crop: SeasonalCrop }) {
  return (
    <div className="mt-2 space-y-1.5 text-sm text-muted-foreground">
      {crop.harvestPeriod ? (
        <p className="flex items-center gap-1.5">
          <CalendarDays aria-hidden className="size-4 shrink-0 text-leaf" />
          {crop.harvestPeriod}
        </p>
      ) : null}
      {crop.district ? (
        <p className="flex items-center gap-1.5">
          <MapPin aria-hidden className="size-4 shrink-0 text-leaf" />
          {crop.district}
        </p>
      ) : null}
      {crop.farmerName ? (
        <p className="flex items-center gap-1.5">
          <User aria-hidden className="size-4 shrink-0 text-leaf" />
          {crop.farmerName}
        </p>
      ) : null}
    </div>
  );
}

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
        delay: reduceMotion ? 0 : index * 0.06,
        ease: "easeOut",
      }}
      className="group"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-line transition-shadow duration-300 hover:shadow-lg">
        <CropCardImage crop={crop} />
        <div className="flex flex-1 flex-col p-5">
          <p className="text-[13px] font-semibold text-brand-700">
            {crop.category}
          </p>
          <h3 className="mt-1.5 text-lg font-semibold text-brand-900">
            {crop.name}
          </h3>
          <CropHarvestInfo crop={crop} />
          {crop.pricePerKgFrom ? (
            <p className="mt-auto pt-4">
              <span className="text-sm text-muted-foreground">from </span>
              <span className="text-xl font-semibold text-brand-900 tabular-nums">
                ৳{crop.pricePerKgFrom}
              </span>
              <span className="text-sm text-muted-foreground">/kg</span>
            </p>
          ) : null}
          <Button
            variant="outline"
            render={<Link href={crop.href} />}
            className="mt-4 h-11 w-full border-brand-900/30 text-[15px] font-semibold text-brand-900 hover:bg-brand-100 hover:text-brand-900"
          >
            Explore harvests
          </Button>
        </div>
      </article>
    </motion.li>
  );
}
