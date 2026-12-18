import { BatchDetails } from "@/components/batches/batch-details";

/** Next 16: route params are async. */
export default async function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BatchDetails id={id} />;
}
