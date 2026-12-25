"use client";

import * as React from "react";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import type { AppRole } from "@/lib/auth/auth-utils";
import { useTranslations } from "next-intl";

/**
 * Client-side route guard (UX only — the backend stays the security
 * boundary). Waits for session resolution before redirecting, preserves
 * the intended destination via ?returnTo=, and blocks wrong-role access.
 */
export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: AppRole[];
}) {
  const { data: session, isPending, refetch } = useSession();
  const t = useTranslations("navigation");
  const router = useRouter();
  const pathname = usePathname();
  const refetchedRef = React.useRef(false);

  useEffect(() => {
    if (isPending || session) return;
    // A just-set cookie can still read as a cached logged-out session;
    // refetch once before bouncing to login (guarded against loops).
    if (!refetchedRef.current) {
      refetchedRef.current = true;
      void refetch();
      return;
    }
    router.replace(`/login?returnTo=${encodeURIComponent(pathname)}`);
  }, [isPending, session, router, pathname, refetch]);

  if (isPending) {
    return (
      <div
        aria-busy="true"
        aria-label={t("checkingSession")}
        className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 xl:px-8"
      >
        <div className="h-8 w-56 animate-pulse rounded-md bg-sand motion-reduce:animate-none" />
        <div className="mt-4 h-40 w-full animate-pulse rounded-2xl bg-sand/70 motion-reduce:animate-none" />
      </div>
    );
  }

  if (!session) return null;

  const role = (session.user.role ?? "user") as AppRole;
  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 xl:px-8">
        <h1 className="font-display text-2xl font-semibold text-brand-900">
          {t("accessDenied")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("differentAccountType")}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
