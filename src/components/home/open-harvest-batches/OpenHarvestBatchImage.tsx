"use client";

import { useState } from "react";
import { Sprout } from "lucide-react";

/* eslint-disable @next/next/no-img-element */
export function OpenHarvestBatchImage({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const [unavailable, setUnavailable] = useState(!src);

  if (unavailable) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex size-full items-center justify-center bg-brand-100 text-brand-900"
      >
        <Sprout aria-hidden className="size-9" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setUnavailable(true)}
      className="size-full object-cover transition-transform duration-500 group-hover/card:scale-[1.03] motion-reduce:transition-none"
    />
  );
}
