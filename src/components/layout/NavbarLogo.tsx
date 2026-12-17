import Link from "next/link";
import { Sprout } from "lucide-react";

/**
 * Brand block shared by the navbar and (later) the dashboard topbar.
 * Wordmark size/style must stay identical on every page (PRD FR-X-02).
 */
export function NavbarLogo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label="KrishiHaat — home"
      className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-brand-700/70 focus-visible:outline-none"
    >
      <Sprout aria-hidden className="size-6 text-brand-900" strokeWidth={1.8} />
      <span className="font-display text-lg leading-none font-semibold text-brand-900 lg:text-xl">
        KrishiHaat
      </span>
    </Link>
  );
}
