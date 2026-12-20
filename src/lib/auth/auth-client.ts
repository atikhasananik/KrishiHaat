import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

const configuredAuthBaseURL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim();

if (process.env.NODE_ENV === "production" && !configuredAuthBaseURL) {
  throw new Error(
    "NEXT_PUBLIC_BETTER_AUTH_URL must point to the Express server in production.",
  );
}

export const authBaseURL = (
  configuredAuthBaseURL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "")
).replace(/\/+$/, "");

if (process.env.NODE_ENV === "production") {
  let authURL: URL;
  try {
    authURL = new URL(authBaseURL);
  } catch {
    throw new Error(
      "NEXT_PUBLIC_BETTER_AUTH_URL must be an HTTPS origin without a path.",
    );
  }
  const isLocalHttpBuild =
    process.env.VERCEL !== "1" &&
    authURL.protocol === "http:" &&
    (authURL.hostname === "localhost" || authURL.hostname === "127.0.0.1");
  if (
    (authURL.protocol !== "https:" && !isLocalHttpBuild) ||
    authURL.pathname !== "/" ||
    authURL.search ||
    authURL.hash
  ) {
    throw new Error(
      "NEXT_PUBLIC_BETTER_AUTH_URL must be an HTTPS origin without a path.",
    );
  }
}

/**
 * Centralized Better Auth client (AUTHENTICATION.md §1/§4).
 * Uses Express directly in local development and the same-origin Vercel
 * rewrite in production. Better Auth's client sends credentials with
 * requests. Never import server secrets here.
 */
export const authClient = createAuthClient({
  baseURL: authBaseURL,
  basePath: "/api/v1/auth",
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        role: { type: "string", required: false },
        phone: { type: "string", required: false },
        district: { type: "string", required: false },
        address: { type: "string", required: false },
        farmName: { type: "string", required: false },
        isVerified: { type: "boolean", required: false, input: false },
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
