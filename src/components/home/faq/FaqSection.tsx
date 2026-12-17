import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FaqAccordion } from "./FaqAccordion";

/**
 * "Still have questions?" panel (DESIGN-DIRECTION §8, §27 C19). KrishiHaat
 * has no messaging/support channel yet (buyer↔operator messaging is out of
 * scope — PRD §13), so the panel says so honestly and points to the footer
 * contact details (§7) instead of linking to an invented channel.
 */
function FaqContactCTA() {
  return (
    <div className="mt-8 rounded-2xl bg-cream p-6 ring-1 ring-line">
      <h3 className="text-lg font-semibold text-brand-900">
        Still have questions?
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        KrishiHaat doesn&rsquo;t offer live chat or direct messaging yet.
        Check your buyer dashboard for order updates, and reach us using the
        contact details listed in the site footer.
      </p>
      <Button
        render={<Link href="/batches" />}
        className="mt-5 h-11 bg-leaf px-6 text-[15px] font-semibold text-ink hover:bg-leaf/90"
      >
        Browse Harvests
      </Button>
    </div>
  );
}

/**
 * Frequently Asked Questions (DESIGN-DIRECTION §8, §27 C19) — two-column
 * layout: sticky intro + farmer photo + help panel left, single-open
 * accordion right. Stacks on mobile. Server shell; the accordion is the
 * client boundary.
 */
export function FaqSection() {
  return (
    <section aria-labelledby="faq-heading" className="bg-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
            <p className="flex items-center gap-2.5 text-sm font-semibold text-leaf">
              <span aria-hidden className="h-px w-8 bg-leaf" />
              Need a little help?
            </p>
            <h2
              id="faq-heading"
              className="font-display mt-4 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]"
            >
              Got Questions? We&rsquo;ve Got Answers.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground lg:text-lg">
              Everything you need to know about ordering seasonal harvests,
              payments, farmers, and delivery through KrishiHaat.
            </p>

            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-line">
              <Image
                src="/images/faq/farmer-help.webp"
                alt="Farmer crouching beside a basket of freshly picked produce"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <FaqContactCTA />
          </div>

          <div className="lg:col-span-7">
            <FaqAccordion />
          </div>
        </div>
      </div>
    </section>
  );
}
