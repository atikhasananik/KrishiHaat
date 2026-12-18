"use client";

import { motion, useReducedMotion } from "motion/react";
import { ProcessStep } from "@/components/home/how-it-works/ProcessStep";
import { ABOUT_PROCESS_STEPS } from "./about-process-steps";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function AboutProcessSection() {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <section
      id="how-it-works"
      aria-labelledby="about-process-heading"
      className="scroll-mt-24 bg-sand"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <Reveal>
          <SectionHeading
            id="about-process-heading"
            title="From choosing a harvest to following its journey."
            description="A straightforward pre-order flow, with clear batch details and order status along the way."
            align="center"
          />
        </Reveal>

        <div className="relative mt-12 lg:mt-16">
          <motion.div
            aria-hidden
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
              ease: "easeOut",
            }}
            className="absolute top-[68px] right-[12%] left-[12%] hidden origin-left border-t-2 border-dashed border-leaf/50 lg:block"
          />
          <div
            aria-hidden
            className="absolute top-8 bottom-8 left-7 border-l-2 border-dashed border-leaf/50 md:hidden"
          />

          <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {ABOUT_PROCESS_STEPS.map((step, index) => (
              <ProcessStep
                key={step.id}
                step={step}
                index={index}
                reduceMotion={reduceMotion}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
