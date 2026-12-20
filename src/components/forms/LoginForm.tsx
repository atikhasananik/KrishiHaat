"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signIn, useSession } from "@/lib/auth/auth-client";
import { primeApiToken } from "@/lib/api";
import { isSafeReturnTo } from "@/lib/auth/auth-utils";
import {
  normalizeDashboardRole,
  ROLE_HOME,
} from "@/lib/dashboard/navigation";
import { RegisterInput } from "./RegisterInput";
import { PasswordInput } from "./PasswordInput";

/**
 * Login form (P-06). Submits to the Better Auth server via the
 * centralized client; generic credential errors on purpose
 * (FR-AUTH-05/AC-003.2 — never reveal which field was wrong).
 */
export function LoginForm() {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [passwordError, setPasswordError] = React.useState<
    string | undefined
  >();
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

  React.useEffect(() => {
    const error = new URLSearchParams(window.location.search).get("error");
    if (!error || formError) return;

    const retry = "Please try Google sign-in again.";
    const messages: Record<string, string> = {
      state_mismatch: `That Google sign-in expired or was already used. ${retry}`,
      invalid_code: `Google returned an expired sign-in code. ${retry}`,
      no_code: `Google sign-in did not finish. ${retry}`,
      access_denied: "You cancelled Google sign-in.",
      unable_to_get_user_info: `We couldn't read your Google profile. ${retry}`,
      email_not_verified:
        "Your Google account's email must be verified before signing in.",
      account_already_linked_to_different_user:
        "That Google account is linked to a different KrishiHaat account.",
      oauth_provider_not_found:
        "Google sign-in is not configured on the server. Use email and password or contact support.",
      google: `Google sign-in failed. ${retry}`,
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormError(messages[error] ?? `Google sign-in failed (${error}). ${retry}`);
  }, [formError]);

  const handleSubmit = async () => {
    if (submitting) return;
    let invalid = false;
    if (!email.trim()) {
      setEmailError("Email address is required.");
      invalid = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Enter a valid email address.");
      invalid = true;
    } else {
      setEmailError(undefined);
    }
    if (!password) {
      setPasswordError("Password is required.");
      invalid = true;
    } else {
      setPasswordError(undefined);
    }
    setFormError(null);
    if (invalid) return;

    setSubmitting(true);
    const { data, error } = await signIn.email({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (error) {
      setFormError("Email or password is incorrect.");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const returnTo = params.get("returnTo");
    // Refresh the shared session store with the new cookie before leaving,
    // so guards/navbar never see the stale logged-out session.
    await refetch();
    // Prime the JWT cache now (best-effort): the dashboard's first parallel
    // fetches then reuse it instead of racing the token endpoint.
    await primeApiToken();
    // Land directly on the role home from the sign-in response; going via
    // /dashboard would race the cached (logged-out) session store.
    const roleHome = ROLE_HOME[normalizeDashboardRole(data?.user?.role)];
    router.push(isSafeReturnTo(returnTo) ? returnTo : roleHome);
    router.refresh();
  };

  return (
    <div>
      <RegisterInput
        id="loginEmail"
        label="Email Address"
        required
        type="email"
        autoComplete="email"
        error={emailError}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
      />

      <PasswordInput
        id="loginPassword"
        label="Password"
        required
        error={passwordError}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        placeholder="••••••••"
      />

      {formError ? (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <Button
        onClick={handleSubmit}
        disabled={submitting}
        className="h-11 w-full text-sm font-semibold"
      >
        {submitting ? (
          <>
            <Loader2
              aria-hidden
              className="animate-spin motion-reduce:animate-none"
            />
            Signing in…
          </>
        ) : (
          "Sign In"
        )}
      </Button>
    </div>
  );
}
