import { Suspense } from "react";
import { BatchDetails, BatchDetailsSkeleton } from "@/components/batches/batch-details";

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
