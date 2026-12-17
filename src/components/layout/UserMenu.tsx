"use client";

import Link from "next/link";
import { LayoutDashboard, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ROLE_DASHBOARD_HREF, type NavbarRole } from "./nav-links";

/** Minimal identity the navbar needs; supplied by the auth layer when it exists. */
export interface NavbarUser {
  name: string;
  image?: string | null;
  role: NavbarRole;
}

const ROLE_LABEL: Record<NavbarRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

/** One badge map for roles everywhere (COMPONENT-PLAN RoleBadge). */
export function RoleBadge({ role }: { role: NavbarRole }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "font-medium",
        role === "operator" && "bg-brand-100 text-brand-900 hover:bg-brand-100",
        role === "admin" && "bg-harvest/15 text-[#7a5a00] hover:bg-harvest/15",
        role === "user" && "bg-sand text-ink hover:bg-sand",
      )}
    >
      {ROLE_LABEL[role]}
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
}: {
  user: NavbarUser;
  onLogout?: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-11 rounded-full hover:bg-brand-100/70"
          />
        }
        aria-label={`Account menu for ${user.name}`}
      >
        <Avatar className="size-9">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-brand-100 text-sm font-semibold text-brand-900">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64 p-2">
        <DropdownMenuLabel className="px-2 py-1.5">
          <span className="block truncate text-sm font-medium text-foreground">
            {user.name}
          </span>
          <span className="mt-1.5 block">
            <RoleBadge role={user.role} />
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          render={<Link href={ROLE_DASHBOARD_HREF[user.role]} />}
          className="cursor-pointer px-2 py-2 text-[15px]"
        >
          <LayoutDashboard aria-hidden className="size-4" />
          Dashboard
        </DropdownMenuItem>
        {onLogout ? (
          <DropdownMenuItem
            onClick={onLogout}
            className="cursor-pointer px-2 py-2 text-[15px]"
          >
            <LogOut aria-hidden className="size-4" />
            Logout
          </DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
