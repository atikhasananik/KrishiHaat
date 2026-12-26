import { getTranslations } from "next-intl/server";
import { DesktopNavigation } from "./DesktopNavigation";
import { AuthNav } from "@/components/auth/AuthNav";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { NavbarLogo } from "./NavbarLogo";
import { ThemeToggle } from "./ThemeToggle";

/**
 * Public navbar (DESIGN-DIRECTION §7, WIREFRAMES §2.1).
 * Server component: interactivity lives in the client islands it composes.
 * AuthNav supplies the session-based actions (login/register or avatar menu).
 */
export async function Navbar() {
  const t = await getTranslations("common");
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-lg focus:bg-primary focus:px-4 focus:text-sm focus:font-medium focus:text-white"
      >
        {t("skipToContent")}
      </a>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 md:px-6 xl:px-8">
        <NavbarLogo />
        <DesktopNavigation className="hidden flex-1 items-center justify-center lg:flex" />
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <NotificationBell />
          {/* Mobile: toggle lives in the hamburger menu (MobileNavigation)
              so the bar fits logo + actions at 320px without squeezing. */}
          <LanguageSwitcher className="hidden lg:inline-flex" />
          <AuthNav />
        </div>
      </div>
    </header>
  );
}
