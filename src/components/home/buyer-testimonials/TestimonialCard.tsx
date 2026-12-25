"use client";

import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import {
  TestimonialAttribution,
  TestimonialStars,
} from "./TestimonialAttribution";
import type { BuyerTestimonial } from "./mock-testimonials";

export function TestimonialCard({
  testimonial,
  index,
  reduceMotion,
}: {
  testimonial: BuyerTestimonial;
  index: number;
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
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : index * 0.06,
        ease: "easeOut",
      }}
      className="group flex h-full flex-col rounded-2xl bg-card p-6 ring-1 ring-line transition-shadow duration-300 hover:shadow-lg"
    >
      <blockquote className="flex-1">
        <p className="text-[15px] leading-relaxed text-foreground/85">
          {quote}
        </p>
      </blockquote>
      {testimonial.rating ? (
        <span className="mt-4 block">
          <TestimonialStars rating={testimonial.rating} />
        </span>
      ) : null}
      <div className="mt-5">
        <TestimonialAttribution
          testimonial={testimonial}
          avatarClassName="size-10"
          nameClassName="text-[15px]"
        />
      </div>
    </motion.figure>
  );
}
