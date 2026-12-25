"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth/auth-client";
import { useTranslations } from "next-intl";
import {
  normalizeDashboardRole,
  ROLE_HOME,
} from "@/lib/dashboard/navigation";

/** /dashboard → the signed-in role's own home. */
export default function DashboardIndexPage() {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (!session) return;
    router.replace(ROLE_HOME[normalizeDashboardRole(session.user.role)]);
  }, [session, router]);

  return (
    <div aria-busy="true" aria-label={t("opening")} className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}
