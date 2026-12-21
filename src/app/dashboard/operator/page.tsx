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
import { firstName, formatBdt, formatDate } from "@/lib/dashboard/format";
import { getOperatorStats, type OperatorStats } from "@/lib/api";

export default function OperatorDashboardPage() {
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
          setStatsError("Your harvest numbers could not be loaded.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, user?.id, user]);

  if (!user) return null;

  const verified = !!user.isVerified;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={`Welcome back, ${firstName(user.name)}`}
        description="Your farm account, verification state and harvest activity."
        actions={
          <Button
            render={<Link href="/dashboard/profile" />}
            variant="outline"
            className="h-9 text-[13px]"
          >
            Farm profile
          </Button>
        }
      />

      {!verified ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-harvest/35 bg-harvest/10 px-4 py-3.5 text-sm text-warning">
          <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            <span className="font-semibold">Verification pending.</span> An
            admin reviews farmer accounts before harvest listings go live. You
            can complete your farm profile now.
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
              Try again
            </Button>
          </div>
        ) : stats ? (
          <StatLedger
            items={[
              {
                label: "Total batches",
                value: stats.totalHarvests,
                hint: `${stats.openHarvests} open now`,
                icon: Sprout,
              },
              {
                label: "Open batches",
                value: stats.openHarvests,
                hint: "Accepting pre-orders",
              },
              {
                label: "Total kg sold",
                value: stats.totalKgSold,
                hint: "Paid pre-orders",
              },
              {
                label: "Total revenue",
                value: formatBdt(stats.totalRevenue),
                hint: "Validated payments",
              },
            ]}
          />
        ) : (
          <Skeleton aria-busy="true" className="h-[122px] w-full rounded-2xl" />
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
            { label: "Farm / group", value: user.farmName || "Not added yet" },
            { label: "District", value: user.district || "Not added yet" },
            { label: "Phone", value: user.phone || "Not added yet" },
            {
              label: "Verification",
              value: verified ? (
                <Badge
                  variant="secondary"
                  className="bg-brand-100 text-brand-900"
                >
                  <ShieldCheck aria-hidden className="size-3" />
                  Verified
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-warning-soft text-warning">
                  Pending review
                </Badge>
              ),
            },
            { label: "Member since", value: formatDate(user.createdAt) },
          ]}
        />
        <ProfileCompletenessCard
          fields={[
            { label: "Name", done: !!user.name },
            { label: "Farm / group name", done: !!user.farmName },
            { label: "Phone number", done: !!user.phone },
            { label: "District", done: !!user.district },
            { label: "Account verified", done: verified },
          ]}
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">Harvest listings</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Publish, edit and retire the harvests buyers can pre-order.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            render={<Link href="/dashboard/operator/my-batches" />}
            variant="outline"
            className="h-9 gap-1.5 text-[13px]"
          >
            Manage harvests
            <ArrowRight aria-hidden className="size-3.5" />
          </Button>
          {verified ? (
            <Button
              render={<Link href="/dashboard/operator/add-batch" />}
              className="h-9 gap-1.5 text-[13px]"
            >
              <Plus aria-hidden className="size-3.5" />
              Add harvest
            </Button>
          ) : (
            <Button
              disabled
              title="Available after verification"
              className="h-9 gap-1.5 text-[13px]"
            >
              <Plus aria-hidden className="size-3.5" />
              Add harvest
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
