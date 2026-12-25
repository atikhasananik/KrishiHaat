import { SOCIAL_LINKS } from "./social-links";
import { SocialIcon } from "./SocialIcons";
import { useTranslations } from "next-intl";

/**
 * Footer social row (DESIGN-DIRECTION §7/§8, register C21): current brand
 * SVGs in circular ring buttons. Hrefs are centralized placeholders in
 * social-links.ts until real profile URLs exist.
 */
export function FooterSocialLinks() {
  const t = useTranslations("footer");
  return (
    <ul className="mt-6 flex flex-wrap gap-3">
      {SOCIAL_LINKS.map((social) => {
        const external = social.href.startsWith("http");
        return (
          <li key={social.id}>
            <a
              href={social.href}
              {...(external
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
              aria-label={t("socialLink", { name: social.label })}
              className="inline-flex size-11 items-center justify-center rounded-full text-cream/80 ring-1 ring-white/15 transition-colors duration-200 hover:bg-leaf hover:text-brand-950 hover:ring-leaf focus-visible:ring-2 focus-visible:ring-leaf focus-visible:outline-none motion-reduce:transition-none"
            >
              <SocialIcon id={social.id} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
