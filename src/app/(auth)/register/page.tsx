import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/forms/RegisterForm";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return buildPageMetadata({
    title: t("registerMetadataTitle"),
    description: t("registerMetadataDescription"),
    path: "/register",
    noIndex: true,
  });
}

/**
 * Registration page (P-07) — refined per owner direction: desktop
 * split-screen (branding panel ~42%, form panel ~58% capped at 560px),
 * with a "Back to Home" CTA at the top-left of the form panel.
 * Stacks on mobile (branding panel hidden).
 */
export default async function RegisterPage() {
  const t = await getTranslations("auth");
  const registerBrandPanelProps = {
    heading: t("registerBrandHeading"),
    description: t("registerBrandDescription"),
    points: [
      t("registerPointFarmers"),
      t("registerPointDiscover"),
      t("registerPointPreorder"),
    ],
  };
  return (
    <AuthSplitLayout
      left={<AuthBrandPanel {...registerBrandPanelProps} />}
      right={
        <>
          <h1 className="font-display mt-6 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]">
            {t("registerTitle")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("registerDescription")}
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
            <RegisterForm />
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("hasAccount")}{" "}
            <Link
              href="/login"
              className="font-medium text-brand-700 underline-offset-4 hover:underline"
            >
              {t("signInLink")}
            </Link>
          </p>
        </>
      }
    />
  );
}
