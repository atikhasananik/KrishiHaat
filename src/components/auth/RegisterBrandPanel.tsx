import Image from "next/image";
import { NavbarLogo } from "@/components/layout/navbar/NavbarLogo";

const TRUST_POINTS = [
  "Connect with local farmers.",
  "Discover seasonal harvests.",
  "Experience a smarter way to pre-order.",
];

/**
 * Left branding panel for the registration page (DESIGN-DIRECTION §11
 * refined per owner direction: split-screen, ~42% of the 1100–1280px
 * container). Hidden on mobile (the form takes full width).
 */
export function RegisterBrandPanel() {
  return (
    <div className="relative hidden lg:block">
      <NavbarLogo />
      <h2 className="font-display mt-8 text-[32px] leading-[40px] font-semibold tracking-[-0.01em] text-brand-900">
        Grow Together. Trade Better.
      </h2>
      <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
        Join a growing community connecting local farmers with people who
        value fresh, quality harvests.
      </p>
      <ul className="mt-8 space-y-3">
        {TRUST_POINTS.map((point) => (
          <li
            key={point}
            className="flex items-center gap-3 text-sm text-ink"
          >
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-full bg-leaf"
            />
            {point}
          </li>
        ))}
      </ul>
      <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-line">
        <Image
          src="/images/hero/hero-farmer-sunrise.webp"
          alt="Farmer harvesting crops at sunrise"
          fill
          sizes="(max-width: 1024px) 100vw, 42vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-brand-950/20"
        />
      </div>
    </div>
  );
}
