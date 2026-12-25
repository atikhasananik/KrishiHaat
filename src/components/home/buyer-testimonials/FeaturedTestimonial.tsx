"use client";

import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Quote } from "lucide-react";
import {
  TestimonialAttribution,
  TestimonialStars,
} from "./TestimonialAttribution";
import type { BuyerTestimonial } from "./mock-testimonials";

export function FeaturedTestimonial({
  testimonial,
  reduceMotion,
}: {
  testimonial: BuyerTestimonial;
  reduceMotion: boolean;
}) {
  const t = useTranslations("home");
  const quote = testimonial.id.startsWith("mock-")
    ? t(`testimonials.${testimonial.id}`)
    : testimonial.quote;
  return (
    <motion.figure
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
      className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-card p-8 ring-1 ring-line transition-shadow duration-300 hover:shadow-lg lg:p-10"
    >
      <Quote
        aria-hidden
        className="absolute top-6 right-8 size-14 rotate-180 fill-leaf/20 text-leaf/20"
      />
      <blockquote className="relative flex-1">
        <p className="text-xl leading-relaxed font-medium text-brand-900 lg:text-2xl">
          {quote}
        </p>
      </blockquote>
      {testimonial.rating ? (
        <span className="mt-6 block">
          <TestimonialStars rating={testimonial.rating} />
        </span>
      ) : null}
      <div className="mt-8">
        <TestimonialAttribution
          testimonial={testimonial}
          avatarClassName="size-12"
          nameClassName="text-base"
        />
      </div>
    </motion.figure>
  );
}
