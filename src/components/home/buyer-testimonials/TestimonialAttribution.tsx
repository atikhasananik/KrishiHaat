import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { CustomerAvatar } from "./CustomerAvatar";
import type { BuyerTestimonial } from "./mock-testimonials";

/** Star row rendered only when real rating data exists. */
export function TestimonialStars({ rating }: { rating: number }) {
  return (
    <span
      role="img"
      aria-label={`Rated ${rating} out of 5`}
      className="flex items-center gap-0.5"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(
            "size-4",
            i < rating
              ? "fill-harvest text-harvest"
              : "fill-line text-line",
          )}
        />
      ))}
    </span>
  );
}

export function TestimonialAttribution({
  testimonial,
  avatarClassName,
  nameClassName,
}: {
  testimonial: BuyerTestimonial;
  avatarClassName?: string;
  nameClassName?: string;
}) {
  const meta = [testimonial.district, testimonial.product]
    .filter(Boolean)
    .join(" · ");

  return (
    <figcaption className="flex items-center gap-3.5">
      <CustomerAvatar
        name={testimonial.name}
        image={testimonial.image}
        className={avatarClassName}
      />
      <div className="min-w-0">
        <p
          className={cn(
            "truncate font-semibold text-brand-900",
            nameClassName,
          )}
        >
          {testimonial.name}
        </p>
        {meta ? (
          <p className="truncate text-sm text-muted-foreground">{meta}</p>
        ) : null}
      </div>
    </figcaption>
  );
}
