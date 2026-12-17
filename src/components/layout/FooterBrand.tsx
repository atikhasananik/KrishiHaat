import { NavbarLogo } from "./NavbarLogo";

/**
 * Footer brand column (DESIGN-DIRECTION §7/§8, register C20): onDark logo
 * variant + tagline description. Social links are deferred — none are
 * configured and lucide ships no brand icons; they slot in here when real
 * URLs exist.
 */
export function FooterBrand() {
  return (
    <div>
      <NavbarLogo tone="onDark" />
      <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-cream/70">
        Connecting farmers and buyers through a smarter way to discover and
        pre-order seasonal harvests.
      </p>
    </div>
  );
}
