import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "@/components/forms/LoginForm";
import { AuthBrandPanel } from "@/components/auth/AuthBrandPanel";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Sign In",
  description:
    "Sign in to your KrishiHaat account to manage pre-orders, track harvests, and chat with Krishi AI.",
  path: "/login",
  noIndex: true,
});

const loginBrandPanelProps = {
  eyebrow: "Welcome back",
  heading: "Your Harvest Journey Continues.",
  description:
    "Sign in to explore seasonal harvests, manage your orders, and stay connected with the farmers who grow your food.",
  points: [
    "Discover seasonal harvests.",
    "Manage your pre-orders.",
    "Stay connected with local farmers.",
  ],
};

/**
 * Login page (P-06) — mirrors the registration page's split-screen
 * (branding panel ~42%, form panel max 560px) via the shared
 * AuthSplitLayout. UI only for now (BetterAuth client to be added).
 */
export default function LoginPage() {
  return (
    <AuthSplitLayout
      left={<AuthBrandPanel {...loginBrandPanelProps} />}
      right={
        <>
          <h1 className="font-display mt-6 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to your KrishiHaat account to continue.
          </p>

          <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
            <LoginForm />
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&rsquo;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-brand-700 underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>

          <div className="my-8 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs text-muted-foreground">
              OR CONTINUE WITH
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <GoogleLoginButton />
        </>
      }
    />
  );
}
