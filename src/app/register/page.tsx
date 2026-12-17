import Link from "next/link";
import { RegisterForm } from "@/components/forms/RegisterForm";
import { NavbarLogo } from "@/components/layout/navbar/NavbarLogo";

/**
 * Registration page (P-07). Normative design: one centred 440px white
 * card on cream, brand mark at top, form fields, then a link to the
 * login page.
 */
export default function RegisterPage() {
  return (
    <div className="mx-auto w-full max-w-[440px] px-4 py-16 md:px-6">
      <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <NavbarLogo />
        <h1 className="font-display mt-6 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Join KrishiHaat and become part of a smarter agricultural
          marketplace.
        </p>
        <div className="mt-8">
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
  );
}
