import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { FOOTER_COLUMNS } from "./footer-links";

/**
 * Footer link columns (DESIGN-DIRECTION §7/§8, register C20), driven by
 * the centralized data in footer-links.ts.
 */
export async function FooterNavigation() {
  const t = await getTranslations("footer");
  return (
    <nav aria-label={t("navAria")} className="contents">
      {FOOTER_COLUMNS.map((column) => (
        <div key={column.headingKey}>
          <h3 className="text-sm font-semibold text-cream">
            {t(column.headingKey)}
          </h3>
          <ul className="mt-3">
            {column.links.map((link) => (
              <li key={link.labelKey}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-md text-[15px] text-cream/70 transition-colors duration-200 hover:text-leaf focus-visible:ring-2 focus-visible:ring-leaf/80 focus-visible:outline-none motion-reduce:transition-none"
                >
                  {t(link.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
