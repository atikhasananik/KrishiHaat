import { getTranslations } from "next-intl/server";
import { FooterSocialLinks } from "./FooterSocialLinks";
import { NavbarLogo } from "../navbar/NavbarLogo";

/**
 * Footer brand column (DESIGN-DIRECTION §7/§8, registers C20/C21): onDark
 * logo variant + tagline description + social row (current brand SVGs;
 * hrefs are centralized placeholders until real profile URLs exist).
 */
export async function FooterBrand() {
  const t = await getTranslations("footer");
  return (
    <div>
      <NavbarLogo tone="onDark" />
      <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-cream/70">
        {t("tagline")}
      </p>
      <FooterSocialLinks />
    </div>
  );
}
