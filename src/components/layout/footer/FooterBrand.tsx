import { FooterSocialLinks } from "./FooterSocialLinks";
import { NavbarLogo } from "../navbar/NavbarLogo";

/**
 * Footer brand column (DESIGN-DIRECTION §7/§8, registers C20/C21): onDark
 * logo variant + tagline description + social row (current brand SVGs;
 * hrefs are centralized placeholders until real profile URLs exist).
 */
export function FooterBrand() {
  return (
    <div>
      <NavbarLogo tone="onDark" />
      <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-cream/70">
        Connecting farmers and buyers through a smarter way to discover and
        pre-order seasonal harvests.
      </p>
      <FooterSocialLinks />
    </div>
  );
}
