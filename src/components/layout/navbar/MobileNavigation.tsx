"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { LayoutDashboard, LogOut, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { cn } from "@/lib/utils";
import { NavbarLogo } from "./NavbarLogo";
import { isActiveNavLink, NAV_LINKS, ROLE_DASHBOARD_HREF } from "./nav-links";
import { RoleBadge, type NavbarUser } from "./UserMenu";

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return initials || "?";
}

export function MobileNavigation({
  user,
  onLogout,
}: {
  user?: NavbarUser | null;
  onLogout?: () => void;
}) {
  const pathname = usePathname();
  const tNav = useTranslations("navigation");
  const tCommon = useTranslations("common");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-11 text-ink hover:bg-brand-100/70 lg:hidden"
          />
        }
        aria-label={tNav("openMenu")}
      >
        <Menu aria-hidden className="size-5" />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[85vw] max-w-xs bg-background p-0 text-ink"
      >
        <SheetTitle className="sr-only">{tNav("menuTitle")}</SheetTitle>
        <SheetDescription className="sr-only">
          {tNav("menuDescription")}
        </SheetDescription>

        <div className="px-5 pt-5">
          <NavbarLogo onNavigate={close} />
        </div>

        <nav aria-label={tNav("primary")} className="px-3 py-4">
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => {
              const active = isActiveNavLink(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={close}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-12 items-center rounded-lg px-3 text-base font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-700/70 focus-visible:outline-none",
                      active
                        ? "bg-brand-100 font-medium text-brand-900"
                        : "text-ink/85 hover:bg-brand-100/60 hover:text-brand-900",
                    )}
                  >
                    {tNav(link.labelKey)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto px-5 pb-6">
          {/* Language toggle lives here on mobile (hidden from the navbar
              bar below md) so the top bar fits at 320px. */}
          <div className="flex items-center justify-between pb-4">
            <span className="text-sm font-medium text-ink/85">
              {tCommon("language")}
            </span>
            <LanguageSwitcher size="md" />
          </div>
          <Separator className="bg-line" />
          <div className="pt-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-10 shrink-0">
                    {user.image ? (
                      <AvatarImage src={user.image} alt="" />
                    ) : null}
                    <AvatarFallback className="bg-brand-100 text-sm font-semibold text-brand-900">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium">
                      {user.name}
                    </p>
                    {user.email ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    ) : null}
                    <span className="mt-1 block">
                      <RoleBadge role={user.role} />
                    </span>
                  </div>
                </div>
                <Button
                  render={
                    <Link
                      href={ROLE_DASHBOARD_HREF[user.role]}
                      onClick={close}
                    />
                  }
                  className="h-11 w-full text-[15px] font-medium"
                >
                  <LayoutDashboard aria-hidden className="size-4" />
                  {tCommon("dashboard")}
                </Button>
                {onLogout ? (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      close();
                      onLogout();
                    }}
                    className="h-11 w-full justify-start text-[15px] font-medium text-ink hover:bg-brand-100/70"
                  >
                    <LogOut aria-hidden className="size-4" />
                    {tCommon("logout")}
                  </Button>
                ) : null}
              </div>
            ) : (
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  render={<Link href="/login" onClick={close} />}
                  className="h-11 w-full text-[15px] font-medium text-ink hover:bg-brand-100/70"
                >
                  {tCommon("login")}
                </Button>
                <Button
                  render={<Link href="/register" onClick={close} />}
                  className="h-11 w-full text-[15px] font-medium"
                >
                  {tCommon("register")}
                </Button>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
