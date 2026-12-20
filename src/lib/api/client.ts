import { authClient } from "@/lib/auth/auth-client";

const SERVER_ORIGIN = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

/** Express REST origin. The client never touches MongoDB directly. */
export const API_BASE_URL = `${SERVER_ORIGIN}/api/v1`;

/** Normalised failure from the API envelope. */
export class ApiError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface CachedToken {
  token: string;
  expiresAt: number;
}

// In memory only: a JWT is never written to localStorage (AUTHENTICATION §4).
let cachedToken: CachedToken | null = null;
// Single-flight: concurrent callers (dashboard fires stats+orders+crops at
// once, right after the login redirect) share one token request instead of
// racing several authClient.token() calls in the post-login window.
let tokenRequest: Promise<string> | null = null;
// Bumped on clear (sign-out / 401): an in-flight fetch started before the
// clear must not repopulate the cache afterwards.
let tokenGeneration = 0;

function readExpiry(token: string): number | null {
  try {
    const base64 = token
      .split(".")[1]
      ?.replace(/-/g, "+")
      .replace(/_/g, "/");
    if (!base64) return null;
    const payload = JSON.parse(atob(base64)) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function fetchToken(): Promise<string> {
  if (!tokenRequest) {
    const generation = tokenGeneration;
    tokenRequest = (async () => {
      const { data, error } = await authClient.token();
      const token = data?.token;
      if (error || !token) {
        throw new ApiError(401, "Your session expired. Please sign in again.");
      }
      if (generation === tokenGeneration) {
        cachedToken = {
          token,
          expiresAt: readExpiry(token) ?? Date.now() + 10 * 60_000,
        };
      }
      return token;
    })().finally(() => {
      tokenRequest = null;
    });
  }
  return tokenRequest;
}

async function getToken(force = false): Promise<string> {
  if (
    !force &&
    cachedToken &&
    cachedToken.expiresAt - 30_000 > Date.now()
  ) {
    return cachedToken.token;
  }
  return fetchToken();
}

export function clearApiToken() {
  cachedToken = null;
  tokenGeneration += 1;
}

/**
 * Fetch and cache a fresh JWT now (best-effort). Called right after login
 * so the dashboard's first parallel fetches reuse the primed cache
 * instead of racing the token endpoint in the redirect window.
 */
export async function primeApiToken(): Promise<void> {
  try {
    await getToken(true);
  } catch {
    /* dashboard fetches will retry through the normal 401 path */
  }
}

/**
 * Single client fetch entry point: attaches the short-lived Bearer JWT,
 * refetches once on 401 and retries once, then unwraps the envelope.
 * `jsonBody` controls the default JSON content type (FormData uploads
 * must leave it off so the browser sets the multipart boundary).
 */
async function sendAuthed(
  path: string,
  init: RequestInit,
  forceToken: boolean,
  jsonBody: boolean,
) {
  const token = await getToken(forceToken);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (jsonBody && init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}

async function unwrap<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as {
    message?: string;
    errors?: Record<string, string>;
    data?: unknown;
  } | null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message ?? "Something went wrong. Please try again.",
      payload?.errors,
    );
  }

  return payload?.data as T;
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let response = await sendAuthed(path, init, false, true);
  if (response.status === 401) {
    cachedToken = null;
    response = await sendAuthed(path, init, true, true);
  }
  if (response.status === 401) {
    // Persistent 401 on a protected page: drop the dead session and go
    // to login once (with returnTo) instead of leaving pages empty.
    clearApiToken();
    if (
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/dashboard")
    ) {
      const returnTo = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      window.location.replace(`/login?returnTo=${returnTo}`);
    }
  }
  return unwrap<T>(response);
}

/**
 * Unauthenticated fetch for public endpoints (crops/batches and the
 * guest-accessible Krishi AI chat). Pass `init` for POSTs with a JSON body.
 */
export async function publicFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: init.credentials ?? "include",
  });
  return unwrap<T>(response);
}

/** Multipart image upload to our server (which proxies to ImgBB). */
export async function uploadImageTo(path: string, file: File) {
  // Fresh FormData per attempt: a body consumed by a 401'd request must
  // never be re-sent as-is on the retry.
  const makeForm = () => {
    const form = new FormData();
    form.append("image", file);
    return form;
  };
  let response = await sendAuthed(
    path,
    { method: "POST", body: makeForm() },
    false,
    false,
  );
  if (response.status === 401) {
    cachedToken = null;
    response = await sendAuthed(
      path,
      { method: "POST", body: makeForm() },
      true,
      false,
    );
  }
  return unwrap<{ url: string }>(response);
}

export function queryString(params: object) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [
    string,
    string | number | boolean | undefined,
  ][]) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}
