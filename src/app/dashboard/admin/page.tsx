"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Package,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { AccountIdentityCard } from "@/components/dashboard/shared/account-identity-card";
import { ProfileCompletenessCard } from "@/components/dashboard/shared/profile-completeness-card";
import { StatLedger } from "@/components/dashboard/shared/stat-ledger";
import { useSession } from "@/lib/auth/auth-client";
import { firstName, formatDate } from "@/lib/dashboard/format";
import { getAdminStats, type AdminStats } from "@/lib/api";

const ADMIN_LINKS = [
  {
    href: "/dashboard/admin/crops",
    label: "Crops",
    description: "The catalogue harvests are built from.",
    icon: Leaf,
  },
  {
    href: "/dashboard/admin/users",
    label: "Users",
    description: "Accounts, roles and operator verification.",
    icon: Users,
  },
  {
    href: "/dashboard/admin/harvests",
    label: "Harvests",
    description: "Every published batch and its live stock.",
    icon: Package,
  },
];

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const user = session?.user;

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getAdminStats();
        if (!cancelled) {
          setStats(data);
          setStatsError(null);
        }
      } catch {
        if (!cancelled) {
          setStatsError("Platform numbers could not be loaded.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={`Welcome back, ${firstName(user.name)}`}
        description="The platform at a glance: people, catalogue, harvests and verification."
        actions={
          <Button
            render={<Link href="/dashboard/profile" />}
            variant="outline"
            className="h-9 text-[13px]"
          >
            Admin profile
          </Button>
        }
      />

      <div className="mt-6">
        {statsError ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-4">
            <p className="text-sm text-muted-foreground">{statsError}</p>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              className="h-8 gap-1.5 text-xs"
            >
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : stats ? (
          <StatLedger
            items={[
              {
                label: "Accounts",
                value: stats.totalUsers,
                hint: "Everyone on KrishiHaat",
                icon: Users,
              },
              {
                label: "Farmers",
                value: stats.totalFarmers,
                hint: "Operator accounts",
              },
              {
                label: "Buyers",
                value: stats.totalBuyers,
                hint: "Pre-ordering accounts",
              },
              {
                label: "Harvests",
                value: stats.totalHarvests,
                hint: "Published batches",
              },
            ]}
          />
        ) : (
          <Skeleton aria-busy="true" className="h-[122px] w-full rounded-2xl" />
        )}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
        <div className="flex flex-col justify-between rounded-2xl border border-line bg-white p-5 md:p-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-brand-100">
                <ShieldCheck aria-hidden className="size-4 text-brand-900" />
              </span>
              <h2 className="text-sm font-semibold text-ink">
                Operator verification
              </h2>
            </div>
            {stats ? (
              <p className="mt-3 font-display text-3xl font-semibold text-brand-900 tabular-nums">
                {stats.pendingApprovals}
                <span className="ml-2 font-sans text-sm font-medium text-muted-foreground">
                  {stats.pendingApprovals === 1
                    ? "account waiting"
                    : "accounts waiting"}
                </span>
              </p>
            ) : (
              <Skeleton className="mt-3 h-9 w-40" />
            )}
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Unverified farmer accounts cannot publish harvests until an
              admin reviews their farm details.
            </p>
          </div>
          <Button
            render={<Link href="/dashboard/admin/users" />}
            variant="outline"
            className="mt-5 h-9 w-fit gap-1.5 text-[13px]"
          >
            Review accounts
            <ArrowRight aria-hidden className="size-3.5" />
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {ADMIN_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-5 transition-colors hover:border-brand-700/40 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-brand-100">
                  <Icon aria-hidden className="size-4 text-brand-900" />
                </span>
                <span className="mt-6">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                    {link.label}
                    <ArrowRight
                      aria-hidden
                      className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
                    />
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    {link.description}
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
            { label: "District", value: user.district || "Not added yet" },
            { label: "Phone", value: user.phone || "Not added yet" },
            { label: "Member since", value: formatDate(user.createdAt) },
          ]}
        />
        <ProfileCompletenessCard
          fields={[
            { label: "Name", done: !!user.name },
            { label: "Phone number", done: !!user.phone },
            { label: "District", done: !!user.district },
          ]}
        />
      </div>
    </div>
  );
}
