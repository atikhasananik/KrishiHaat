import Link from "next/link";
import {
  ClipboardList,
  MoreHorizontal,
  Pencil,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Batch, BatchStatus } from "@/lib/api";
import { useTranslations } from "next-intl";

/** Row actions shared by the desktop table and mobile cards (one menu, no duplication). */
export function BatchActionsMenu({
  batch,
  onEdit,
  onCancel,
  onDelete,
  onStatusChange,
}: {
  batch: Batch;
  onEdit: (batch: Batch) => void;
  onCancel: (batch: Batch) => void;
  onDelete: (batch: Batch) => void;
  onStatusChange: (batch: Batch, status: BatchStatus) => void;
}) {
  const t = useTranslations("operatorDashboard");
  return (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-sm" aria-label={t("actionsFor", { title: batch.title })} />}
                          >
                            <MoreHorizontal aria-hidden />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem
                              disabled={batch.status !== "open"}
                              onClick={() => onEdit(batch)}
                            >
                              <Pencil aria-hidden />
                              {t("editHarvest")}
                            </DropdownMenuItem>
                            <DropdownMenuItem render={<Link href={`/dashboard/operator/my-batches/${batch._id}`} />}>
                              <ClipboardList aria-hidden />
                              {t("viewOrders")}
                            </DropdownMenuItem>
                            {batch.status === "open" ? (
                              <DropdownMenuItem
                                disabled={batch.soldKg === 0}
                                onClick={() => void onStatusChange(batch, "dispatched")}
                              >
                                <Truck aria-hidden />
                                {batch.soldKg === 0
                                  ? t("noOrdersForDispatch")
                                  : t("markDispatched")}
                              </DropdownMenuItem>
                            ) : null}
                            {batch.status === "open" ? (
                              <DropdownMenuItem variant="destructive" onClick={() => onCancel(batch)}>
                                <XCircle aria-hidden />
                                {t("cancelHarvest")}
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={() => onDelete(batch)}>
                              <Trash2 aria-hidden />
                              {t("deleteHarvest")}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
  );
}
