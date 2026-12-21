"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FeaturedTestimonial } from "./FeaturedTestimonial";
import { TestimonialCard } from "./TestimonialCard";
import { BUYER_TESTIMONIALS_MOCK, type BuyerTestimonial } from "./mock-testimonials";

/**
 * "Buyer stories" (DESIGN-DIRECTION §8). Renders featured + supporting
 * testimonials from data; with no data it shows a polished empty state —
 * never invented content. Default data is the clearly-marked dev mock
 * (register C18) until the reviews API exists.
 */
export function BuyerTestimonialsSection({
  testimonials = BUYER_TESTIMONIALS_MOCK,
}: {
  testimonials?: BuyerTestimonial[];
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const [featured, ...supporting] = testimonials;

  return (
    <section
      aria-labelledby="buyer-testimonials-heading"
      className="bg-background"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-leaf">
            <span aria-hidden className="h-px w-8 bg-leaf" />
            Buyer stories
          </p>
          <h2
            id="buyer-testimonials-heading"
            className="font-display mt-4 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]"
          >
            Trusted by People Who Value Freshness.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground lg:text-lg">
            Discover what buyers think about connecting directly with local
            farmers through KrishiHaat.
          </p>
        </div>

        {featured ? (
          <div className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <FeaturedTestimonial
                testimonial={featured}
                reduceMotion={reduceMotion}
              />
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {supporting.slice(0, 2).map((testimonial, i) => (
                <TestimonialCard
                  key={testimonial.id}
                  testimonial={testimonial}
                  index={i + 1}
                  reduceMotion={reduceMotion}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="relative mt-10 overflow-hidden rounded-2xl bg-card px-6 py-12 text-center ring-1 ring-line lg:mt-12 lg:py-16">
            <Quote
              aria-hidden
              className="mx-auto size-12 rotate-180 fill-leaf/25 text-leaf/25"
            />
            <h3 className="mt-4 text-xl font-semibold text-brand-900">
              Buyer stories are on their way
            </h3>
            <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Once pre-orders are delivered, real buyer stories will live
              here.
            </p>
            <Button
              render={<Link href="/batches" />}
              className="mt-6 h-11 bg-leaf px-6 text-[15px] font-semibold text-brand-950 hover:bg-leaf/90"
            >
              Browse Harvests
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
