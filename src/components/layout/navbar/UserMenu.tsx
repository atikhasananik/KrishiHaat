"use client";

import Link from "next/link";
import { Crown, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ROLE_DASHBOARD_HREF, type NavbarRole } from "./nav-links";

/** Minimal identity the navbar needs, supplied by the Better Auth session. */
export interface NavbarUser {
  name: string;
  email?: string;
  image?: string | null;
  role: NavbarRole;
}

const ROLE_LABEL_KEY: Record<
  NavbarRole,
  "roleBuyer" | "roleOperator" | "roleAdmin"
> = {
  user: "roleBuyer",
  operator: "roleOperator",
  admin: "roleAdmin",
};

/** One badge map for roles everywhere (COMPONENT-PLAN RoleBadge). */
export function RoleBadge({
  role,
  superAdmin = false,
}: {
  role: NavbarRole;
  superAdmin?: boolean;
}) {
  const t = useTranslations("common");
  if (superAdmin) {
    return (
      <Badge className="gap-1 bg-primary font-medium text-white hover:bg-primary">
        <Crown aria-hidden className="size-3" />
        {t("superAdmin")}
      </Badge>
    );
  }
  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium",
        role === "operator" && "bg-brand-100 text-brand-900 hover:bg-brand-100",
        role === "admin" && "bg-harvest/15 text-warning hover:bg-harvest/15",
        role === "user" && "bg-sand text-ink hover:bg-sand",
      )}
    >
      {t(ROLE_LABEL_KEY[role])}
    </Badge>
  );
}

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

export function UserMenu({
  user,
  onLogout,
  profileHref,
}: {
  user: NavbarUser;
  onLogout?: () => void;
  /** Rendered only where a profile route exists (dashboard). */
  profileHref?: string;
}) {
  const t = useTranslations("common");
  const name = user.name || t("accountNameFallback");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-11 gap-2 rounded-full pr-3 pl-1 hover:bg-brand-100/70"
          />
        }
        aria-label={t("accountMenu", { name })}
      >
        <Avatar className="size-9">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-brand-100 text-sm font-semibold text-brand-900">
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-[12rem] truncate text-sm font-medium text-ink sm:inline">
          {name}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-72 p-2">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-start gap-3 px-2 py-2">
            <Avatar size="lg">
              {user.image ? <AvatarImage src={user.image} alt="" /> : null}
              <AvatarFallback className="bg-brand-100 text-sm font-semibold text-brand-900">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-foreground">
                {name}
              </span>
              {user.email ? (
                <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </span>
              ) : null}
              <span className="mt-1.5 block">
                <RoleBadge role={user.role} />
              </span>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {profileHref ? (
          <DropdownMenuItem
            render={<Link href={profileHref} />}
            className="cursor-pointer px-2 py-2 text-[15px]"
          >
            <UserRound aria-hidden className="size-4" />
            {t("profile")}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          render={<Link href={ROLE_DASHBOARD_HREF[user.role]} />}
          className="cursor-pointer px-2 py-2 text-[15px]"
        >
          <LayoutDashboard aria-hidden className="size-4" />
          {t("dashboard")}
        </DropdownMenuItem>
        {onLogout ? (
          <DropdownMenuItem
            variant="destructive"
            onClick={onLogout}
            className="cursor-pointer px-2 py-2 text-[15px]"
          >
            <LogOut aria-hidden className="size-4" />
            {t("logout")}
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
