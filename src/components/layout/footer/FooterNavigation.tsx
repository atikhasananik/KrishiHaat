import Link from "next/link";
import { FOOTER_COLUMNS } from "./footer-links";

/**
 * Footer link columns (DESIGN-DIRECTION §7/§8, register C20), driven by
 * the centralized data in footer-links.ts.
 */
export function FooterNavigation() {
  return (
    <nav aria-label="Footer" className="contents">
      {FOOTER_COLUMNS.map((column) => (
        <div key={column.heading}>
          <h3 className="text-sm font-semibold text-cream">
            {column.heading}
          </h3>
          <ul className="mt-3">
            {column.links.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-md text-[15px] text-cream/70 transition-colors duration-200 hover:text-leaf focus-visible:ring-2 focus-visible:ring-leaf/80 focus-visible:outline-none motion-reduce:transition-none"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
