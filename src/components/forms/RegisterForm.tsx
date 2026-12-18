"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signUp, useSession } from "@/lib/auth/auth-client";
import { isSafeReturnTo } from "@/lib/auth/auth-utils";
import {
  normalizeDashboardRole,
  ROLE_HOME,
} from "@/lib/dashboard/navigation";
import { DISTRICTS } from "@/lib/districts";
import { FormField } from "./FormField";
import { RegisterInput } from "./RegisterInput";
import { PasswordInput } from "./PasswordInput";
import { DistrictSelect } from "./DistrictSelect";
import { AccountTypeSelector } from "./AccountTypeSelector";
import { cn } from "@/lib/utils";

type AccountType = "buyer" | "operator";

interface RegisterFormState {
  fullName: string;
  email: string;
  profileImage: File | null;
  password: string;
  phone: string;
  district: string;
  accountType: AccountType;
  farmName: string;
}

const initialState: RegisterFormState = {
  fullName: "",
  email: "",
  profileImage: null,
  password: "",
  phone: "",
  district: "",
  accountType: "buyer",
  farmName: "",
};

function passwordError(password: string): string | undefined {
  if (!password) return undefined;
  const problems: string[] = [];
  if (password.length < 6) problems.push("at least 6 characters");
  if (!/[A-Z]/.test(password)) problems.push("one uppercase letter");
  if (!/[a-z]/.test(password)) problems.push("one lowercase letter");
  if (problems.length === 0) return undefined;
  return `Password must be ${problems.join(" and ")}.`;
}

function validate(values: RegisterFormState): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.fullName.trim()) {
    errors.fullName = "Full name is required.";
  }
  if (!values.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.password) {
    errors.password = "Password is required.";
  } else {
    const pwError = passwordError(values.password);
    if (pwError) errors.password = pwError;
  }
  if (!values.phone.trim()) {
    errors.phone = "Phone number is required.";
  }
  if (!values.district) {
    errors.district = "Please select a district.";
  }
  if (values.accountType === "operator" && !values.farmName.trim()) {
    errors.farmName = "Farm/Group name is required.";
  }

  return errors;
}

/**
 * Registration form (P-07). Submits to the Better Auth server via the
 * centralized client; validation mirrors the documented rules and values
 * are preserved when validation fails. The optional profile image is not
 * sent yet (no image hosting in the auth flow).
 */
export function RegisterForm() {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();
  const [state, setState] = React.useState<RegisterFormState>(initialState);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  // Already signed in? Skip the form and go straight to the target.
  React.useEffect(() => {
    if (isPending || !session) return;
    const params = new URLSearchParams(window.location.search);
    const returnTo = params.get("returnTo");
    const target = isSafeReturnTo(returnTo)
      ? returnTo
      : ROLE_HOME[normalizeDashboardRole(session.user.role)];
    router.replace(target);
  }, [isPending, session, router]);

  const set = <K extends keyof RegisterFormState>(
    key: K,
    value: RegisterFormState[K],
  ) => {
    setState((prev) => ({ ...prev, [key]: value }));
    // Clear the error for this field as soon as it changes.
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    const nextErrors = validate(state);
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const { data, error } = await signUp.email({
      name: state.fullName.trim(),
      email: state.email.trim(),
      password: state.password,
      phone: state.phone.trim(),
      district: state.district,
      role: state.accountType === "operator" ? "operator" : "user",
      ...(state.accountType === "operator"
        ? { farmName: state.farmName.trim() }
        : {}),
    });
    setSubmitting(false);

    if (error) {
      if (error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
        setErrors({ email: "An account with this email already exists." });
      } else if (error.code === "INVALID_EMAIL") {
        setErrors({ email: "Enter a valid email address." });
      } else if (error.code?.includes("PASSWORD")) {
        setErrors({
          password: error.message ?? "Password does not meet requirements.",
        });
      } else {
        setFormError(error.message ?? "Something went wrong. Please try again.");
      }
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const returnTo = params.get("returnTo");
    // Refresh the shared session store with the new cookie before leaving.
    await refetch();
    // Direct to the (server-sanitised) role home — same stale-session
    // race as login if routed via /dashboard.
    const roleHome = ROLE_HOME[normalizeDashboardRole(data?.user?.role)];
    router.push(isSafeReturnTo(returnTo) ? returnTo : roleHome);
    router.refresh();
  };

  return (
    <div>
      <RegisterInput
        id="fullName"
        label="Full Name"
        required
        error={errors.fullName}
        value={state.fullName}
        onChange={(e) => set("fullName", e.target.value)}
        placeholder="e.g., Rima Ahmed"
        autoComplete="name"
      />

      <RegisterInput
        id="email"
        label="Email Address"
        required
        type="email"
        autoComplete="email"
        error={errors.email}
        value={state.email}
        onChange={(e) => set("email", e.target.value)}
        placeholder="you@example.com"
      />

      <FormField id="profileImage" label="Profile Image (optional)">
        <input
          id="profileImage"
          type="file"
          accept="image/*"
          className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-transparent file:text-sm file:font-medium"
          onChange={(e) => set("profileImage", e.target.files?.[0] ?? null)}
        />
      </FormField>

      <PasswordInput
        id="password"
        label="Password"
        required
        helper="At least 6 characters, with one uppercase and one lowercase letter."
        error={errors.password}
        value={state.password}
        onChange={(e) => set("password", e.target.value)}
        autoComplete="new-password"
        placeholder="••••••••"
      />

      <RegisterInput
        id="phone"
        label="Phone Number"
        required
        error={errors.phone}
        value={state.phone}
        onChange={(e) => set("phone", e.target.value)}
        placeholder="e.g., 01XXXXXXXX"
        autoComplete="tel"
      />

      <DistrictSelect
        id="district"
        label="District"
        required
        districts={[...DISTRICTS]}
        error={errors.district}
        value={state.district}
        onChange={(e) => set("district", e.target.value)}
      />

      <AccountTypeSelector
        value={state.accountType}
        onChange={(value) => set("accountType", value)}
      />

      {state.accountType === "operator" ? (
        <RegisterInput
          id="farmName"
          label="Farm/Group Name"
          required
          error={errors.farmName}
          value={state.farmName}
          onChange={(e) => set("farmName", e.target.value)}
          placeholder="e.g., Himsagar Farmers"
        />
      ) : null}

      {formError ? (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <Button
        onClick={handleSubmit}
        disabled={submitting}
        className={cn("h-11 w-full text-sm font-semibold")}
      >
        {submitting ? (
          <>
            <Loader2
              aria-hidden
              className="animate-spin motion-reduce:animate-none"
            />
            Creating account…
          </>
        ) : (
          "Create account"
        )}
      </Button>
    </div>
  );
}
