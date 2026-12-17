import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

/**
 * Centralized Better Auth client (AUTHENTICATION.md §1/§4).
 * Talks to the Express Better Auth server at {NEXT_PUBLIC_BETTER_AUTH_URL}
 * + /api/v1/auth. Credentials (session cookie) are sent by better-fetch.
 * Never import server secrets here.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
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
