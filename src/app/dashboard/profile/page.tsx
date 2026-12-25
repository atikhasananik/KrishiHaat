"use client";

import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";

import { ProfileForm } from "@/components/dashboard/profile/profile-form";
import { useSession } from "@/lib/auth/auth-client";
import { formatDate } from "@/lib/dashboard/format";
import { normalizeDashboardRole } from "@/lib/dashboard/navigation";
import { districtMessageKey } from "@/lib/districts";

export default function ProfilePage() {
  const t = useTranslations("dashboard");
  const tDistricts = useTranslations("districts");
  const { data: session } = useSession();
  const user = session?.user;
  if (!user) return null;

  const role = normalizeDashboardRole(user.role);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("profile")}
        description={t("profileDescription")}
      />

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-5">
          <AccountIdentityCard
            user={{
              name: user.name,
              email: user.email,
              image: user.image,
              role,
            }}
            items={[
              { label: t("phone"), value: user.phone || t("notAdded") },
              { label: t("district"), value: user.district ? tDistricts(districtMessageKey(user.district)) : t("notAdded") },
              ...(role === "operator"
                ? [
                    {
                      label: t("farmGroup"),
                      value: user.farmName || t("notAdded"),
                    },
                    {
                      label: t("verification"),
                      value: user.isVerified ? (
                        <Badge
                          variant="secondary"
                          className="bg-brand-100 text-brand-900"
                        >
                          <ShieldCheck aria-hidden className="size-3" />
                          {t("verified")}
                        </Badge>
                      ) : (
                        <Badge
                          variant="secondary"
                          className="bg-warning-soft text-warning"
                        >
                          {t("pendingReview")}
                        </Badge>
                      ),
                    },
                  ]
                : []),
              { label: t("memberSince"), value: formatDate(user.createdAt) },
            ]}
          />

          <p className="rounded-2xl border border-line bg-card px-5 py-4 text-xs leading-relaxed text-muted-foreground">
            {t("accountManaged")}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 md:p-6">
          <h2 className="text-sm font-semibold text-ink">{t("accountDetails")}</h2>
          <p className="mt-1 mb-5 text-xs leading-relaxed text-muted-foreground">
            {t("accountDetailsDescription")}
          </p>
          <ProfileForm />
        </div>
      </div>
    </div>
  );
}
