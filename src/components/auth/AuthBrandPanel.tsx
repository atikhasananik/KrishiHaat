import Image from "next/image";
import { useTranslations } from "next-intl";
import { NavbarLogo } from "@/components/layout/navbar/NavbarLogo";

export interface AuthBrandPanelProps {
  eyebrow?: string;
  heading: string;
  description: string;
  points: string[];
  imageSrc?: string;
  imageAlt?: string;
}

/**
 * Shared left branding panel for auth pages (register + login).
 * Hidden on mobile (the form takes full width).
 */
export function AuthBrandPanel({
  eyebrow,
  heading,
  description,
  points,
  imageSrc = "/images/hero/hero-farmer-sunrise.webp",
  imageAlt,
}: AuthBrandPanelProps) {
  const t = useTranslations("auth");
  return (
    <div className="relative hidden lg:block">
      <NavbarLogo />
      {eyebrow ? (
        <p className="flex items-center gap-2.5 text-sm font-semibold text-leaf">
          <span aria-hidden className="h-px w-8 bg-leaf" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display mt-4 text-[32px] leading-[40px] font-semibold tracking-[-0.01em] text-brand-900">
        {heading}
      </h2>
      <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
        {description}
      </p>
      <ul className="mt-8 space-y-3">
        {points.map((point) => (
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
          src={imageSrc}
          alt={imageAlt ?? t("brandImageAlt")}
          fill
          sizes="(max-width: 1024px) 100vw, 42vw"
          className="object-cover"
        />
        <div aria-hidden className="absolute inset-0 bg-brand-950/20" />
      </div>
    </div>
  );
}
