import { DesktopNavigation } from "./DesktopNavigation";
import { MobileNavigation } from "./MobileNavigation";
import { NavbarActions } from "./NavbarActions";
import { NavbarLogo } from "./NavbarLogo";
import type { NavbarUser } from "./UserMenu";

/**
 * Public navbar (DESIGN-DIRECTION §7, WIREFRAMES §2.1).
 * Server component: interactivity lives in the client islands it composes.
 * No session is fetched here — pass `user`/`onLogout` once auth exists.
 * TODO: move into the (public) route-group layout when dashboards are built,
 * so dashboard routes use their own topbar instead of this navbar.
 */
export function Navbar({
  user,
  onLogout,
}: {
  user?: NavbarUser | null;
  onLogout?: () => void;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-cream text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-lg focus:bg-brand-900 focus:px-4 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 md:px-6 xl:px-8">
        <NavbarLogo />
        <DesktopNavigation className="hidden flex-1 items-center justify-center md:flex" />
        <div className="ml-auto flex items-center gap-1">
          <div className="hidden items-center gap-1.5 md:flex">
            <NavbarActions user={user} onLogout={onLogout} />
          </div>
          <MobileNavigation user={user} onLogout={onLogout} />
        </div>
      </div>
    </header>
  );
}
