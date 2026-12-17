import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * External crop/harvest imagery is an arbitrary admin-supplied URL, so
 * the Next image optimizer has no allowlisted hosts to work with.
 * A plain lazy img with a brand fallback is the honest option here.
 */
/* eslint-disable @next/next/no-img-element */
export function RemoteImage({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  if (!src) {
    return (
      <span
        aria-hidden
        className={cn(
          "flex items-center justify-center bg-brand-100 text-brand-900",
          className,
        )}
      >
        <Sprout className="size-4" strokeWidth={1.8} />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn("bg-sand object-cover", className)}
    />
  );
}
