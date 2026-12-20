import { NextResponse, type NextRequest } from "next/server";
import { ROLE_DASHBOARD_HREF } from "@/components/layout/navbar/nav-links";
import {
  isSafeReturnTo,
  normalizeAppRole,
  type AppRole,
} from "@/lib/auth/auth-utils";

/**
 * Next.js 16 Proxy: early, server-side route protection for dashboards
 * and auth pages. This is UX/navigation defence only — the Express API
 * remains the authorization boundary (JWT + DB role lookup per request).
 *
 * Session data is never trusted from the cookie alone: when a session
 * cookie is present we ask the Better Auth server (get-session) and
 * only trust its validated user + role.
 *
 * The proxy's session check is only for navigation UX; if the API lookup
 * is unavailable, the client guard and Express authorization remain in
 * control rather than redirecting a valid session to login.
 */

// Ask the Express app directly (ADR-009): behind the same-origin proxy this
// app and the API share a host, so fetching the public origin would route
// back through the rewrite. In production, require the direct API origin.
const AUTH_BASE_URL = (
  process.env.API_ORIGIN ||
  (process.env.NODE_ENV === "development" ? "http://localhost:8000" : "")
).replace(/\/+$/, "");

if (!AUTH_BASE_URL && process.env.NODE_ENV === "production") {
  console.warn(
    "[proxy] API_ORIGIN is unset; server-side dashboard role redirects are disabled.",
  );
}

const ROLE_SEGMENTS: readonly AppRole[] = ["user", "operator", "admin"];

/** Verify the forwarded session cookie against Better Auth. */
async function resolveSessionRole(
  cookieHeader: string | null,
): Promise<AppRole | null | "unavailable"> {
  if (!AUTH_BASE_URL) return "unavailable";
  if (!cookieHeader || !cookieHeader.includes("session_token")) return null;

  try {
    const response = await fetch(`${AUTH_BASE_URL}/api/v1/auth/get-session`, {
      headers: { cookie: cookieHeader },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return "unavailable";

    const payload = (await response.json().catch(() => undefined)) as {
      user?: { role?: string | null } | null;
    } | undefined;
    if (!payload) return "unavailable";
    if (!payload?.user) return null;
    return normalizeAppRole(payload.user.role);
  } catch {
    return "unavailable";
  }
}

/**
 * A returnTo is only honoured when it is a safe same-origin path that
 * this role may actually enter (never /login|/register, never another
 * role's dashboard).
 */
function safeReturnToForRole(returnTo: string | null, role: AppRole): string | null {
  if (!isSafeReturnTo(returnTo)) return null;
  if (returnTo === "/login" || returnTo.startsWith("/login?")) return null;
  if (returnTo === "/register" || returnTo.startsWith("/register?")) return null;

  const segment = returnTo.split("/")[2];
  if (
    segment &&
    (ROLE_SEGMENTS as readonly string[]).includes(segment) &&
    segment !== role
  ) {
    return null;
  }
  return returnTo;
}

function redirectTo(request: NextRequest, path: string) {
  return NextResponse.redirect(new URL(path, request.url));
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isDashboard =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const cookieHeader = request.headers.get("cookie");

  // No session cookie reaches this domain (cross-site deployment, or a
  // genuinely logged-out visitor on a same-site setup where the client
  // guard will bounce). Fail open: never block here on absence alone —
  // `ProtectedRoute` owns the logged-out redirect client-side, and the
  // API rejects unauthenticated calls regardless.
  if (!cookieHeader?.includes("session_token")) {
    return NextResponse.next();
  }

  const role = await resolveSessionRole(cookieHeader);
  if (role === "unavailable") {
    return NextResponse.next();
  }

  // Cookie present but not a valid session: treat as logged out.
  if (!role) {
    if (isDashboard) {
      const login = new URL("/login", request.url);
      login.searchParams.set("returnTo", `${pathname}${search}`);
      return NextResponse.redirect(login);
    }
    return NextResponse.next();
  }

  const home = ROLE_DASHBOARD_HREF[role];

  // Already signed in: auth pages forward to a safe target or role home.
  if (isAuthPage) {
    const returnTo = request.nextUrl.searchParams.get("returnTo");
    return redirectTo(request, safeReturnToForRole(returnTo, role) ?? home);
  }

  // Bare /dashboard → own role home.
  if (pathname === "/dashboard") {
    return redirectTo(request, home);
  }

  // Another role's dashboard (any depth) → own role home.
  const segment = pathname.split("/")[2];
  if (
    segment &&
    (ROLE_SEGMENTS as readonly string[]).includes(segment) &&
    segment !== role
  ) {
    return redirectTo(request, home);
  }

  // Allowed (own dashboard or shared /dashboard/profile). no-store keeps
  // browser-back after logout from serving a cached protected page.
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
