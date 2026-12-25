"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { BatchForm } from "@/components/dashboard/operator/batch-form";
import { useSession } from "@/lib/auth/auth-client";
import { useTranslations } from "next-intl";

export default function NewHarvestPage() {
  const t = useTranslations("operatorDashboard");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { data: session } = useSession();
  const verified = !!session?.user.isVerified;

  if (!verified) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <DashboardPageHeader
          title={t("addHarvest")}
          description={t("addHarvestDescription")}
        />
        <div className="mt-6 rounded-2xl border border-harvest/35 bg-harvest/10 p-5 text-sm text-warning">
          <p className="flex items-center gap-2 font-semibold">
            <ShieldAlert aria-hidden className="size-4" />
            {t("verificationPending")}
          </p>
          <p className="mt-1.5 leading-relaxed">
            {t("addHarvestVerificationDescription")}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button render={<Link href="/dashboard/operator/my-batches" />} variant="outline" className="h-9 gap-1.5 text-[13px]">
              <ArrowLeft aria-hidden className="size-3.5" />
              {t("backToMyHarvests")}
            </Button>
            <Button render={<Link href="/dashboard/profile" />} className="h-9 text-[13px]">
              {t("farmProfile")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <DashboardPageHeader
        title={t("addHarvest")}
        description={t("addHarvestFormDescription")}
        actions={
          <Button render={<Link href="/dashboard/operator/my-batches" />} variant="ghost" className="h-9 gap-1.5 text-[13px]">
            <ArrowLeft aria-hidden className="size-3.5" />
            {tCommon("back")}
          </Button>
        }
      />
      <div className="mt-6 rounded-2xl border border-line bg-card p-5 md:p-6">
        <BatchForm
          onCancel={() => router.push("/dashboard/operator/my-batches")}
          onSaved={() => router.push("/dashboard/operator/my-batches")}
        />
      </div>
    </div>
  );
}
