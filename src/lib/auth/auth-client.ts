import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

const authBaseURL =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ??
  (process.env.NODE_ENV === "development" ? "http://localhost:8000" : undefined);

/**
 * Centralized Better Auth client (AUTHENTICATION.md §1/§4).
 * Uses the Express origin in local development and the same-origin API
 * rewrite in production. Credentials (session cookie) are sent by
 * better-fetch. Never import server secrets here.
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
