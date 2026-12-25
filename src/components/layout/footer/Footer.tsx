import { getTranslations } from "next-intl/server";
import { FooterBrand } from "./FooterBrand";
import { FooterNavigation } from "./FooterNavigation";

/**
 * Bottom bar (DESIGN-DIRECTION §7/§8, register C20): dynamic copyright
 * year left, brand tagline right. Privacy/Terms links omitted until those
 * pages exist.
 */
async function FooterBottomBar() {
  const t = await getTranslations("footer");
  const year = new Date().getFullYear();
  return (
    <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-7 text-sm text-cream/60 sm:flex-row sm:items-center sm:justify-between">
      <p>{t("copyright", { year })}</p>
      <p>{t("bottomTagline")}</p>
    </div>
  );
}

/**
 * Site footer (DESIGN-DIRECTION §7/§8, register C20) — brand-950 ground,
 * cream text, leaf hover accents. Mounted site-wide in the root layout
 * (sticky via the flex-column shell). Newsletter, socials, and contact
 * details are deferred: none exist in the product yet (C20), and none are
 * faked here.
 */
export function Footer() {
  return (
    <footer className="bg-brand-950 text-cream">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-6 lg:py-20 xl:px-8">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8">
          <FooterBrand />
          <FooterNavigation />
        </div>
        <FooterBottomBar />
      </div>
    </footer>
  );
}
