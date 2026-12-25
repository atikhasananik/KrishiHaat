import Link from "next/link";
import { useTranslations } from "next-intl";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_HOME, type DashboardRole } from "@/lib/dashboard/navigation";

/**
 * In-dashboard forbidden panel (P-26): explains which role owns the
 * area and offers the way back, instead of a silent redirect.
 */
export function ForbiddenPanel({ role }: { role: DashboardRole }) {
  const t = useTranslations("dashboardNavigation");
  const tCommon = useTranslations("common");
  const roleLabel = tCommon(
    role === "user" ? "roleBuyer" : role === "operator" ? "roleOperator" : "roleAdmin",
  );

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-100">
        <ShieldX aria-hidden className="size-5 text-brand-900" strokeWidth={1.7} />
      </span>
      <h1 className="font-display mt-4 text-xl font-semibold text-brand-900">
        {t("forbiddenTitle")}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {t("forbiddenDescription", { role: roleLabel })}
      </p>
      <Button
        render={<Link href={ROLE_HOME[role]} />}
        className="mt-6 h-10 px-4"
      >
        {t("goToMyDashboard")}
      </Button>
    </div>
  );
}
