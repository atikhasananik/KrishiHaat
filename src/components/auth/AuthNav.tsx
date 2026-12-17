"use client";

import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth/auth-client";
import { toNavbarUser } from "@/lib/auth/auth-utils";
import { NavbarActions } from "@/components/layout/navbar/NavbarActions";
import { MobileNavigation } from "@/components/layout/navbar/MobileNavigation";

/**
 * Session bridge for the public navbar: reads the Better Auth session
 * client-side and renders the desktop/mobile actions. Logout calls the
 * official signOut method, then returns to the homepage.
 */
export function AuthNav() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  if (isPending) {
    return (
      <span
        aria-hidden
        className="h-9 w-24 animate-pulse rounded-full bg-brand-100 motion-reduce:animate-none"
      />
    );
  }

  const user = session?.user ? toNavbarUser(session.user) : null;

  return (
    <>
      <div className="hidden items-center gap-1.5 md:flex">
        <NavbarActions user={user} onLogout={handleLogout} />
      </div>
      <MobileNavigation user={user} onLogout={handleLogout} />
    </>
  );
}
