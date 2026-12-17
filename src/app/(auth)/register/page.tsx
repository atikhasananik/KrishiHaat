import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RegisterForm } from "@/components/forms/RegisterForm";
import { RegisterBrandPanel } from "@/components/auth/RegisterBrandPanel";

/**
 * Registration page (P-07) — refined per owner direction: desktop
 * split-screen (branding panel ~42%, form panel ~58% capped at 560px),
 * with a "Back to Home" CTA at the top-left of the form panel.
 * Stacks on mobile (branding panel hidden).
 */
export default function RegisterPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <RegisterBrandPanel />

        <div className="max-w-[560px]">
          <Link
            href="/"
            className="inline-flex h-11 items-center gap-2 rounded-md px-3 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-100/60 hover:text-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700/70"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to Home
          </Link>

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
        </div>
      </div>
    </div>
  );
}
