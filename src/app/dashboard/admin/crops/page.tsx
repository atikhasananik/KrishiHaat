"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/auth-client";
import { Leaf, Plus, RefreshCw, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { CropFormDialog } from "@/components/dashboard/admin/crops/crop-form-dialog";
import { CropsTable } from "@/components/dashboard/admin/crops/crops-table";
import { DeleteCropDialog } from "@/components/dashboard/admin/crops/delete-crop-dialog";
import {
  ApiError,
  deleteCrop,
  listAdminCrops,
  updateCrop,
  type Crop,
} from "@/lib/api";

function messageFor(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<Crop[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editor, setEditor] = useState<{ crop: Crop | null } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listAdminCrops();
        if (!cancelled) {
          setCrops(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            messageFor(loadError, "Could not load the crop catalogue."),
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, session?.user.id, isPending, session]);

  const refresh = () => setReloadKey((key) => key + 1);

  const toggleActive = async (crop: Crop) => {
    setBusyId(crop._id);
    try {
      await updateCrop(crop._id, { isActive: !crop.isActive });
      toast.success(crop.isActive ? "Crop deactivated" : "Crop activated");
      refresh();
    } catch (toggleError) {
      toast.error(messageFor(toggleError, "Could not update the crop."));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async (crop: Crop) => {
    try {
      await deleteCrop(crop._id);
      toast.success("Crop deleted");
      refresh();
    } catch (deleteError) {
      toast.error(messageFor(deleteError, "Could not delete the crop."));
    }
  };

  const loading = crops === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="Crops"
        description="The master catalogue every harvest is built from. Deactivate a crop to retire it without losing history."
        actions={
          <Button
            onClick={() => setEditor({ crop: null })}
            className="h-9 gap-1.5 text-[13px]"
          >
            <Plus aria-hidden className="size-3.5" />
            Add crop
          </Button>
        }
      />

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-card">
        {loading ? (
          <div aria-busy="true" aria-label="Loading crops" className="p-4 md:p-5">
            <div className="grid gap-3 md:hidden" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2.5 rounded-xl border border-line p-3">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 md:block">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-40 max-w-full" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
                <Skeleton className="size-7 rounded-md" />
              </div>
            ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive-soft">
              <TriangleAlert
                aria-hidden
                className="size-5 text-destructive"
                strokeWidth={1.7}
              />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              The catalogue didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              {error}
            </p>
            <Button
              variant="outline"
              onClick={refresh}
              className="mt-5 h-9 gap-1.5 text-[13px]"
            >
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : crops && crops.length === 0 ? (
          <EmptyState
            icon={Leaf}
            title="No crops in the catalogue yet"
            description="Add the first crop so verified operators can publish harvests from it."
            action={
              <Button
                onClick={() => setEditor({ crop: null })}
                className="h-9 gap-1.5 text-[13px]"
              >
                <Plus aria-hidden className="size-3.5" />
                Add crop
              </Button>
            }
          />
        ) : crops ? (
          <CropsTable
            crops={crops}
            actions={{
              onEdit: (crop) => setEditor({ crop }),
              onToggleActive: (crop) => void toggleActive(crop),
              onDelete: (crop) => setDeleteTarget(crop),
              busyId,
            }}
          />
        ) : null}
      </div>

      {editor ? (
        <CropFormDialog
          key={editor.crop?._id ?? "new"}
          crop={editor.crop}
          onClose={() => setEditor(null)}
          onSaved={refresh}
        />
      ) : null}

      {deleteTarget ? (
        <DeleteCropDialog
          crop={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      ) : null}
    </div>
  );
}
