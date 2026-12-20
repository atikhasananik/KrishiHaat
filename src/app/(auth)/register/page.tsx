import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/forms/RegisterForm";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Create Account",
  description:
    "Create a KrishiHaat account to pre-order fresh harvests as a buyer or sell your harvests as a verified farmer group.",
  path: "/register",
  noIndex: true,
});

const registerBrandPanelProps = {
  heading: "Grow Together. Trade Better.",
  description:
    "Join a growing community connecting local farmers with people who value fresh, quality harvests.",
  points: [
    "Connect with local farmers.",
    "Discover seasonal harvests.",
    "Experience a smarter way to pre-order.",
  ],
};

/**
 * Registration page (P-07) — refined per owner direction: desktop
 * split-screen (branding panel ~42%, form panel ~58% capped at 560px),
 * with a "Back to Home" CTA at the top-left of the form panel.
 * Stacks on mobile (branding panel hidden).
 */
export default function RegisterPage() {
  return (
    <AuthSplitLayout
      left={<AuthBrandPanel {...registerBrandPanelProps} />}
      right={
        <>
          <h1 className="font-display mt-6 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Join KrishiHaat and become part of a smarter agricultural
            marketplace.
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <RegisterForm />
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-brand-700 underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </>
      }
    />
  );
}
