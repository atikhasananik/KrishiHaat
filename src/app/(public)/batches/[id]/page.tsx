import type { Metadata } from "next";
import { Suspense } from "react";
import {
  BatchDetails,
  BatchDetailsSkeleton,
} from "@/components/batches/batch-details";
import { getBatchServer } from "@/lib/api/server";
import { buildPageMetadata } from "@/lib/seo/metadata";

function truncateDescription(text: string, maxLength = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Dynamic metadata from the real batch record (title, description, canonical, OG). */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  try {
    const batch = await getBatchServer(id);
    const description = truncateDescription(
      batch.description?.trim() ||
        `Pre-order ${batch.cropName} from ${batch.farmName} in ${batch.district} through KrishiHaat.`,
    );

    return buildPageMetadata({
      title: batch.title,
      description,
      path: `/batches/${batch._id}`,
      keywords: [
        batch.cropName,
        batch.farmName,
        batch.district,
        "harvest pre-order",
      ],
      // Only orderable harvests should be indexed; closed/cancelled pages stay
      // accessible but out of search results.
      noIndex: batch.status !== "open",
    });
  } catch {
    return {
      title: "Harvest not available",
      robots: { index: false, follow: false },
    };
  }
}

/** Next 16: route params are async. Data is fetched server-side (RSC). */
export default async function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<BatchDetailsSkeleton />}>
      <BatchDetails id={id} />
    </Suspense>
  );
}
