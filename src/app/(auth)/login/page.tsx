import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { LoginForm } from "@/components/forms/LoginForm";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return buildPageMetadata({
    title: t("loginMetadataTitle"),
    description: t("loginMetadataDescription"),
    path: "/login",
    noIndex: true,
  });
}

/**
 * Login page (P-06) — mirrors the registration page's split-screen
 * (branding panel ~42%, form panel max 560px) via the shared
 * AuthSplitLayout. UI only for now (BetterAuth client to be added).
 */
export default async function LoginPage() {
  const t = await getTranslations("auth");
  const loginBrandPanelProps = {
    eyebrow: t("loginEyebrow"),
    heading: t("loginBrandHeading"),
    description: t("loginBrandDescription"),
    points: [
      t("loginPointDiscover"),
      t("loginPointOrders"),
      t("loginPointFarmers"),
    ],
  };
  return (
    <AuthSplitLayout
      left={<AuthBrandPanel {...loginBrandPanelProps} />}
      right={
        <>
          <h1 className="font-display mt-6 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]">
            {t("welcomeBack")}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("loginDescription")}
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("noAccount")}{" "}
            <Link
              href="/register"
              className="font-medium text-brand-700 underline-offset-4 hover:underline"
            >
              {t("createAccountLink")}
            </Link>
          </p>

          <div className="my-8 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs text-muted-foreground">
              {t("continueWith")}
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <GoogleLoginButton />
        </>
      }
    />
  );
}
