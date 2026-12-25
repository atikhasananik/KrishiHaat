"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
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
import { validateRegisterForm, type RegisterFormState } from "./register-form.validation";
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


/**
 * Registration form (P-07). Submits to the Better Auth server via the
 * centralized client; validation mirrors the documented rules and values
 * are preserved when validation fails. The optional profile image is not
 * sent yet (no image hosting in the auth flow).
 */
export function RegisterForm() {
  const t = useTranslations("auth");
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
    const nextErrors = validateRegisterForm(state);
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
        setErrors({ email: "accountExists" });
      } else if (error.code === "INVALID_EMAIL") {
        setErrors({ email: "validEmail" });
      } else if (error.code?.includes("PASSWORD")) {
        setErrors({ password: "passwordRequirements" });
      } else {
        setFormError(t("somethingWentWrong"));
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
        label={t("fullName")}
        required
        error={errors.fullName ? t("fullNameRequired") : undefined}
        value={state.fullName}
        onChange={(e) => set("fullName", e.target.value)}
        placeholder={t("fullNamePlaceholder")}
        autoComplete="name"
      />

      <RegisterInput
        id="email"
        label={t("emailAddress")}
        required
        type="email"
        autoComplete="email"
        error={errors.email ? t(errors.email) : undefined}
        value={state.email}
        onChange={(e) => set("email", e.target.value)}
        placeholder={t("emailPlaceholder")}
      />

      <FormField id="profileImage" label={t("profileImageOptional")}>
        <input
          id="profileImage"
          type="file"
          accept="image/*"
          className="h-11 w-full rounded-md border border-line bg-card px-3 text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-transparent file:text-sm file:font-medium"
          onChange={(e) => set("profileImage", e.target.files?.[0] ?? null)}
        />
      </FormField>

      <PasswordInput
        id="password"
        label={t("password")}
        required
        helper={t("passwordRequirements")}
        error={errors.password ? t(errors.password) : undefined}
        value={state.password}
        onChange={(e) => set("password", e.target.value)}
        autoComplete="new-password"
        placeholder="••••••••"
      />

      <RegisterInput
        id="phone"
        label={t("phoneNumber")}
        required
        error={errors.phone ? t("phoneRequired") : undefined}
        value={state.phone}
        onChange={(e) => set("phone", e.target.value)}
        placeholder={t("phonePlaceholder")}
        autoComplete="tel"
      />

      <DistrictSelect
        id="district"
        label={t("district")}
        required
        districts={[...DISTRICTS]}
        error={errors.district ? t("districtRequired") : undefined}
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
          label={t("farmGroupName")}
          required
          error={errors.farmName ? t("farmNameRequired") : undefined}
          value={state.farmName}
          onChange={(e) => set("farmName", e.target.value)}
          placeholder={t("farmNamePlaceholder")}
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
            {t("creatingAccount")}
          </>
        ) : (
          t("createAccount")
        )}
      </Button>
    </div>
  );
}
