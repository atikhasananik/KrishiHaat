"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";
import { ProfileCompletenessCard } from "@/components/dashboard/shared/profile-completeness-card";
import { StatLedger } from "@/components/dashboard/shared/stat-ledger";
import { useSession } from "@/lib/auth/auth-client";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import { getOperatorStats, type OperatorStats } from "@/lib/api";
import { useLocale, useTranslations } from "next-intl";
import { INTL_LOCALES } from "@/i18n/config";
import { districtMessageKey } from "@/lib/districts";

export default function OperatorDashboardPage() {
  const t = useTranslations("operatorDashboard");
  const tDashboard = useTranslations("dashboard");
  const tDistricts = useTranslations("districts");
  const locale = useLocale();
  const numberLocale = INTL_LOCALES[locale as keyof typeof INTL_LOCALES].number;
  const dateLocale = INTL_LOCALES[locale as keyof typeof INTL_LOCALES].date;
  const { data: session } = useSession();
  const user = session?.user;

  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await getOperatorStats();
        if (!cancelled) {
          setStats(data);
          setStatsError(null);
        }
      } catch {
        if (!cancelled) {
          setStatsError(t("loadNumbersFailed"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, user?.id, user, t]);

  if (!user) return null;

  const verified = !!user.isVerified;
  const greetingName = user.name.trim().split(/\s+/)[0] || t("there");

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("welcomeBack", { name: greetingName })}
        description={t("dashboardDescription")}
        actions={
          <Button
            render={<Link href="/dashboard/profile" />}
            variant="outline"
            className="h-9 text-[13px]"
          >
            {t("farmProfile")}
          </Button>
        }
      />

      {!verified ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-harvest/35 bg-harvest/10 px-4 py-3.5 text-sm text-warning">
          <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            <span className="font-semibold">{t("verificationPending")}</span>{" "}
            {t("verificationPendingDescription")}
          </p>
        </div>
      ) : null}

      <div className="mt-6">
        {statsError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-4">
            <p className="text-sm text-muted-foreground">{statsError}</p>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              className="h-8 gap-1.5 text-xs"
            >
              <RefreshCw aria-hidden className="size-3.5" />
              {t("tryAgain")}
            </Button>
          </div>
        ) : stats ? (
          <StatLedger
            items={[
              {
                label: t("totalHarvests"),
                value: stats.totalHarvests,
                hint: t("openNow", { count: stats.openHarvests }),
                icon: Sprout,
              },
              {
                label: t("openHarvests"),
                value: stats.openHarvests,
                hint: t("acceptingPreorders"),
              },
              {
                label: t("totalKgSold"),
                value: stats.totalKgSold,
                hint: t("paidPreorders"),
              },
              {
                label: t("totalRevenue"),
                value: formatBdt(stats.totalRevenue, numberLocale),
                hint: t("validatedPayments"),
              },
            ]}
          />
        ) : (
          <Skeleton aria-busy="true" aria-label={t("loadingNumbers")} className="h-[122px] w-full rounded-2xl" />
        )}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr]">
        <AccountIdentityCard
          user={{
            name: user.name,
            email: user.email,
            image: user.image,
            role: "operator",
          }}
          items={[
            { label: tDashboard("farmGroup"), value: user.farmName || tDashboard("notAdded") },
            { label: tDashboard("district"), value: user.district ? tDistricts(districtMessageKey(user.district)) : tDashboard("notAdded") },
            { label: tDashboard("phone"), value: user.phone || tDashboard("notAdded") },
            {
              label: t("verification"),
              value: verified ? (
                <Badge
                  variant="secondary"
                  className="bg-brand-100 text-brand-900"
                >
                  <ShieldCheck aria-hidden className="size-3" />
                  {tDashboard("verified")}
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-warning-soft text-warning">
                  {tDashboard("pendingReview")}
                </Badge>
              ),
            },
            { label: tDashboard("memberSince"), value: formatDate(user.createdAt, dateLocale) },
          ]}
        />
        <ProfileCompletenessCard
          fields={[
            { label: t("name"), done: !!user.name },
            { label: t("farmGroupName"), done: !!user.farmName },
            { label: t("phoneNumber"), done: !!user.phone },
            { label: tDashboard("district"), done: !!user.district },
            { label: t("accountVerified"), done: verified },
          ]}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">{t("harvestListings")}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("harvestListingsDescription")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            render={<Link href="/dashboard/operator/my-batches" />}
            variant="outline"
            className="h-9 gap-1.5 text-[13px]"
          >
            {t("manageHarvests")}
            <ArrowRight aria-hidden className="size-3.5" />
          </Button>
          {verified ? (
            <Button
              render={<Link href="/dashboard/operator/add-batch" />}
              className="h-9 gap-1.5 text-[13px]"
            >
              <Plus aria-hidden className="size-3.5" />
              {t("addHarvest")}
            </Button>
          ) : (
            <Button
              disabled
              title={t("availableAfterVerification")}
              className="h-9 gap-1.5 text-[13px]"
            >
              <Plus aria-hidden className="size-3.5" />
              {t("addHarvest")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
