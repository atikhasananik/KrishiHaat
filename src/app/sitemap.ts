import type { MetadataRoute } from "next";
import { getAllOpenBatchesServer } from "@/lib/api/server";
import { SITE_URL } from "@/lib/seo/site";

/**
 * Generated per request so a build without API access never fails; the
 * batch fetch itself is cached for an hour via Next's data cache.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/batches`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  let batches: Awaited<ReturnType<typeof getAllOpenBatchesServer>> = [];
  try {
    batches = await getAllOpenBatchesServer();
  } catch {
    console.warn(
      "[sitemap] Open batches are unavailable; serving static public routes only.",
    );
  }

  const seen = new Set<string>();
  const batchEntries: MetadataRoute.Sitemap = [];

  for (const batch of batches) {
    if (!batch?._id || seen.has(batch._id)) continue;
    // The public endpoint already returns open batches; re-check defensively.
    if (batch.status && batch.status !== "open") continue;

    seen.add(batch._id);
    const parsedDate = batch.createdAt ? new Date(batch.createdAt) : null;
    const lastModified =
      parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : undefined;

    batchEntries.push({
      url: `${SITE_URL}/batches/${encodeURIComponent(batch._id)}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  return [...staticEntries, ...batchEntries];
}
