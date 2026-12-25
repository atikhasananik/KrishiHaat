"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Package,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";
import { ProfileCompletenessCard } from "@/components/dashboard/shared/profile-completeness-card";
import { StatLedger } from "@/components/dashboard/shared/stat-ledger";
import { useSession } from "@/lib/auth/auth-client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { RoleBadge } from "@/components/layout/navbar/UserMenu";
import { districtMessageKey } from "@/lib/districts";
import { formatBdt, formatDate, getInitials } from "@/lib/dashboard/format";
import {
  getAdminStats,
  getRevenueChart,
  listUsers,
  type AdminStats,
  type PlatformUser,
  type RevenueByCategory,
} from "@/lib/api";

const ADMIN_LINKS = [
  {
    href: "/dashboard/admin/crops",
    label: "crops",
    description: "cropsLinkDescription",
    icon: Leaf,
  },
  {
    href: "/dashboard/admin/users",
    label: "users",
    description: "usersLinkDescription",
    icon: Users,
  },
  {
    href: "/dashboard/admin/batches",
    label: "batches",
    description: "batchesLinkDescription",
    icon: Package,
  },
  {
    href: "/dashboard/admin/transactions",
    label: "transactions",
    description: "transactionsLinkDescription",
    icon: ReceiptText,
  },
] as const;

export default function AdminDashboardPage() {
  const t = useTranslations("adminDashboard");
  const tDashboard = useTranslations("dashboard");
  const tDistricts = useTranslations("districts");
  const { data: session } = useSession();
  const user = session?.user;
  const reduceMotion = useReducedMotion() ?? false;

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [chart, setChart] = useState<RevenueByCategory[] | null>(null);
  const [recentUsers, setRecentUsers] = useState<PlatformUser[] | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const [data, series] = await Promise.all([
          getAdminStats(),
          getRevenueChart(),
        ]);
        if (!cancelled) {
          setStats(data);
          setChart(series);
          setStatsError(null);
        }
      } catch {
        if (!cancelled) {
          setStatsError(t("couldNotLoadPlatformNumbers"));
        }
      }
      try {
        const data = await listUsers();
        if (!cancelled) setRecentUsers(data.users.slice(0, 5));
      } catch {
        if (!cancelled) setRecentUsers([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, user?.id, user, t]);

  if (!user) return null;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto w-full max-w-6xl"
    >
      <DashboardPageHeader
        title={t("platformOverview")}
        description={t("platformOverviewDescription")}
        actions={
          <Button
            render={<Link href="/dashboard/profile" />}
            variant="ghost"
            className="h-9 text-[13px]"
          >
            {t("adminProfile")}
          </Button>
        }
      />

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
            label={t("platformStatistics")}
            items={[
              {
                label: t("totalUsers"),
                value: stats.totalUsers,
                hint: t("farmersAndBuyers", {
                  farmers: stats.totalFarmers,
                  buyers: stats.totalBuyers,
                }),
                icon: Users,
              },
              {
                label: t("totalOrders"),
                value: stats.totalOrders,
                hint: t("preordersPlaced"),
              },
              {
                label: t("totalBatches"),
                value: stats.totalHarvests,
                hint: t("approvalsPending", { count: stats.pendingApprovals }),
              },
              {
                label: t("totalRevenue"),
                value: formatBdt(stats.totalRevenue),
                hint: t("validatedPayments"),
                emphasis: true,
              },
            ]}
          />
        ) : (
          <Skeleton aria-busy="true" className="h-[122px] w-full rounded-2xl" />
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-line bg-card p-5 md:p-6">
        <h2 className="text-sm font-semibold text-ink">{t("revenueByCrop")}</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t("revenueDescription")}
        </p>
        {chart === null ? (
          <Skeleton className="mt-4 h-36 w-full" />
        ) : chart.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {t("noPaymentsChart")}
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {chart.map((row) => {
              const max = chart[0]?.revenue || 1;
              return (
                <li key={row.category} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0 truncate font-medium text-ink">{row.category}</span>
                  <span
                    role="img"
                    aria-label={t("revenueChartDescription", {
                      category: row.category,
                      revenue: formatBdt(row.revenue),
                      count: row.orders,
                    })}
                    className="h-2.5 min-w-0 flex-1 overflow-hidden rounded-full bg-brand-100"
                  >
                    <span
                      className="block h-full rounded-full bg-brand-700 transition-[width] duration-500 motion-reduce:transition-none"
                      style={{ width: `${Math.max(2, (row.revenue / max) * 100)}%` }}
                    />
                  </span>
                  <span className="shrink-0 font-semibold text-ink tabular-nums">{formatBdt(row.revenue)}</span>
                  <span className="hidden w-16 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">{t("orderCount", { count: row.orders })}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 md:px-6">
          <div>
            <h2 className="text-sm font-semibold text-ink">{t("recentUsers")}</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("recentUsersDescription")}
            </p>
          </div>
          <Link
            href="/dashboard/admin/users"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline hover:underline-offset-4"
          >
            {t("viewAll")}
            <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
        {!recentUsers ? (
          <div aria-busy="true" className="space-y-3 p-5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-40 max-w-full" />
                  <Skeleton className="h-3 w-52 max-w-full" />
                </div>
                <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
              </div>
            ))}
          </div>
        ) : recentUsers.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted-foreground">
            {t("noUsers")}
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {recentUsers.map((member) => (
              <li key={member.id} className="flex items-center gap-3 px-5 py-3 md:px-6">
                <Avatar className="size-9 shrink-0">
                  {member.image ? <AvatarImage src={member.image} alt="" /> : null}
                  <AvatarFallback className="bg-brand-100 text-xs font-semibold text-brand-900">
                    {getInitials(member.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{member.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                </div>
                <RoleBadge role={member.role} />
                <span className="hidden w-24 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">
                  {formatDate(member.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-card p-5 md:p-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-brand-100">
                <ShieldCheck aria-hidden className="size-4 text-brand-900" />
              </span>
              <h2 className="text-sm font-semibold text-ink">
                {t("operatorVerification")}
              </h2>
            </div>
            {stats ? (
              <p className="mt-3 font-display text-3xl font-semibold text-brand-900 tabular-nums">
                {stats.pendingApprovals}
                <span className="ml-2 font-sans text-sm font-medium text-muted-foreground">
                  {t("accountsWaiting", { count: stats.pendingApprovals })}
                </span>
              </p>
            ) : (
              <Skeleton className="mt-3 h-9 w-40" />
            )}
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {t("operatorVerificationDescription")}
            </p>
          </div>
          <Button
            render={<Link href="/dashboard/admin/users" />}
            variant="outline"
            className="mt-5 h-9 w-fit gap-1.5 text-[13px]"
          >
            {t("reviewAccounts")}
            <ArrowRight aria-hidden className="size-3.5" />
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ADMIN_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-card p-5 transition-colors hover:border-brand-700/40 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-brand-100">
                  <Icon aria-hidden className="size-4 text-brand-900" />
                </span>
                <span className="mt-6">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    {t(link.label)}
                    <ArrowRight
                      aria-hidden
                      className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
                    />
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    {t(link.description)}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr]">
        <AccountIdentityCard
          user={{
            name: user.name,
            email: user.email,
            image: user.image,
            role: "admin",
          }}
          items={[
            { label: t("district"), value: user.district ? tDistricts(districtMessageKey(user.district)) : tDashboard("notAdded") },
            { label: t("phone"), value: user.phone || tDashboard("notAdded") },
            { label: t("memberSince"), value: formatDate(user.createdAt) },
          ]}
        />
        <ProfileCompletenessCard
          fields={[
            { label: t("name"), done: !!user.name },
            { label: t("phoneNumber"), done: !!user.phone },
            { label: t("district"), done: !!user.district },
          ]}
        />
      </div>
    </motion.div>
  );
}
