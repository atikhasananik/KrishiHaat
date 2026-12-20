import type { Crop } from "./crops";
import type { Batch, BatchPage } from "./batches";

/**
 * Server-only catalog fetching for React Server Components.
 *
 * Deliberately separate from ./client: that module imports the browser
 * auth client (better-auth/react) and must never be pulled into RSC
 * rendering. Public endpoints need no JWT, so this is a plain
 * no-store fetch against the same Express API + envelope.
 */
// Server-side reads reach the Express app directly: API_ORIGIN in production,
// falling back to the public auth origin and then localhost for development.
const SERVER_ORIGIN = (
  process.env.API_ORIGIN ??
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ??
  "http://localhost:8000"
).replace(/\/+$/, "");

export const SERVER_API_BASE_URL = `${SERVER_ORIGIN}/api/v1`;

/** GET a public catalog endpoint server-side; throws Error(envelope message). */
export async function fetchPublicCatalog<T>(path: string): Promise<T> {
  const response = await fetch(`${SERVER_API_BASE_URL}${path}`, {
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as {
    message?: string;
    data?: unknown;
  } | null;
  if (!response.ok) {
    throw new Error(payload?.message ?? "Could not load data. Please try again.");
  }
  return payload?.data as T;
}

export function getActiveCropsServer() {
  return fetchPublicCatalog<Crop[]>("/crops");
}

export function getBatchServer(id: string) {
  return fetchPublicCatalog<Batch>(`/batches/${id}`);
}

export function getLatestAvailableBatchesServer() {
  return fetchPublicCatalog<BatchPage>(
    "/batches?availableOnly=true&page=1&limit=6",
  );
}
