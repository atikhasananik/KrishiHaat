"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { RegisterInput } from "./RegisterInput";
import { PasswordInput } from "./PasswordInput";

/**
 * Login form (UI only for now — the actual submit is wired when the
 * BetterAuth client lands). Validation mirrors the documented rules:
 * email required + valid format; password required.
 */
export function LoginForm() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [passwordError, setPasswordError] = React.useState<
    string | undefined
  >();

  const handleSubmit = () => {
    if (!email.trim()) {
      setEmailError("Email address is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Enter a valid email address.");
      return;
    }
    if (!password) {
      setPasswordError("Password is required.");
      return;
    }
    // Valid — no handler yet (BetterAuth client to be added).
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

      <Button
        onClick={handleSubmit}
        className="h-11 w-full text-sm font-semibold"
      >
        Sign In
      </Button>
    </div>
  );
}
