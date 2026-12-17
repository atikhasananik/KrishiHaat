"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserMenu, type NavbarUser } from "./UserMenu";

export function NavbarActions({
  user,
  onLogout,
}: {
  user?: NavbarUser | null;
  onLogout?: () => void;
}) {
  if (user) {
    return <UserMenu user={user} onLogout={onLogout} />;
  }

  return (
    <>
      <Button
        variant="ghost"
        render={<Link href="/login" />}
        className="h-11 px-3 text-[15px] font-medium text-ink hover:bg-brand-100/70 hover:text-brand-900 lg:px-3.5"
      >
        Login
      </Button>
      <Button
        render={<Link href="/register" />}
        className="h-11 px-3.5 text-[15px] font-medium lg:px-4"
      >
        Register
      </Button>
    </>
  );
}
