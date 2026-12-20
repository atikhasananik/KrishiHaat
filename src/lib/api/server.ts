import { cache } from "react";
import type { Crop } from "./crops";
import type { Batch, BatchPage } from "./batches";

/**
 * Server-only catalog fetching for React Server Components.
 *
 * Deliberately separate from ./client: that module imports the browser
 * auth client (better-auth/react) and must never be pulled into RSC
 * rendering. Public endpoints need no JWT, so this is a plain fetch
 * against the same Express API + envelope.
 */
// Server-side reads reach the Express app directly: API_ORIGIN in production,
// falling back to the public auth origin and then localhost for development.
const SERVER_ORIGIN = (
  process.env.API_ORIGIN ??
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ??
  "http://localhost:8000"
).replace(/\/+$/, "");

export const SERVER_API_BASE_URL = `${SERVER_ORIGIN}/api/v1`;

interface PublicCatalogOptions {
  /**
   * Cache the response for this many seconds. Omit for the default
   * no-store behaviour used by live page rendering.
   */
  revalidate?: number;
}

/** GET a public catalog endpoint server-side; throws Error(envelope message). */
export async function fetchPublicCatalog<T>(
  path: string,
  options: PublicCatalogOptions = {},
): Promise<T> {
  const response = await fetch(`${SERVER_API_BASE_URL}${path}`, {
    ...(typeof options.revalidate === "number"
      ? { next: { revalidate: options.revalidate } }
      : { cache: "no-store" }),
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

/**
 * React.cache dedupes the metadata + page fetch for the same batch within
 * one request.
 */
export const getBatchServer = cache((id: string) =>
  fetchPublicCatalog<Batch>(`/batches/${id}`),
);

export function getLatestAvailableBatchesServer() {
  return fetchPublicCatalog<BatchPage>(
    "/batches?availableOnly=true&page=1&limit=6",
  );
}

/**
 * Every publicly listed (open) batch, for the sitemap. The public endpoint
 * only returns open batches and caps `limit` at 60, so page through it.
 */
export async function getAllOpenBatchesServer(): Promise<Batch[]> {
  const limit = 60;
  const maxPages = 20;
  const batches: Batch[] = [];

  for (let page = 1; page <= maxPages; page += 1) {
    const result = await fetchPublicCatalog<BatchPage>(
      `/batches?page=${page}&limit=${limit}`,
      { revalidate: 3600 },
    );
    batches.push(...result.batches);
    if (!result.hasNextPage) break;
  }

  return batches;
}
