"use client";

import {
  MoreHorizontal,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { formatDate } from "@/lib/dashboard/format";
import type { Crop } from "@/lib/api";

interface CropActions {
  onEdit: (crop: Crop) => void;
  onToggleActive: (crop: Crop) => void;
  onDelete: (crop: Crop) => void;
  busyId: string | null;
}

function RowActions({ crop, onEdit, onToggleActive, onDelete, busyId }: CropActions & { crop: Crop }) {
  const t = useTranslations("adminDashboard");
  const busy = busyId === crop._id;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("cropActionsFor", { name: crop.name })}
            disabled={busy}
          />
        }
      >
        {busy ? (
          <span className="size-4 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
        ) : (
          <MoreHorizontal aria-hidden />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={() => onEdit(crop)}>
          <Pencil aria-hidden />
          {t("editCrop")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onToggleActive(crop)}>
          <Power aria-hidden />
          {crop.isActive ? t("deactivateCrop") : t("activateCrop")}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(crop)}>
          <Trash2 aria-hidden />
          {t("deleteCrop")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CropsTable({
  crops,
  actions,
}: {
  crops: Crop[];
  actions: CropActions;
}) {
  const t = useTranslations("adminDashboard");
  return (
    <>
      <div className="hidden lg:block">
        <Table>
          <TableCaption className="sr-only">
            {t("cropCatalogueCaption")}
          </TableCaption>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5 text-xs text-muted-foreground">
                {t("crop")}
              </TableHead>
              <TableHead className="text-xs text-muted-foreground">
                {t("category")}
              </TableHead>
              <TableHead className="text-xs text-muted-foreground">
                {t("status")}
              </TableHead>
              <TableHead className="text-xs text-muted-foreground">
                {t("added")}
              </TableHead>
              <TableHead className="pr-5 text-right text-xs text-muted-foreground">
                {t("actions")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {crops.map((crop) => (
              <TableRow key={crop._id}>
                <TableCell className="pl-5">
                  <div className="flex items-center gap-3">
                    <RemoteImage
                      src={crop.image}
                      alt={crop.name}
                      className="size-10 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">
                        {crop.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {crop.season}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className="bg-brand-100 font-medium text-brand-900"
                  >
                    {t(
                      crop.category === "Fruit"
                        ? "categoryFruit"
                        : crop.category === "Vegetable"
                          ? "categoryVegetable"
                          : crop.category === "Rice & Grain"
                            ? "categoryGrain"
                            : crop.category === "Fish"
                              ? "categoryFish"
                              : crop.category === "Honey & Dairy"
                                ? "categoryDairy"
                                : "categorySpice",
                    )}
                  </Badge>
                </TableCell>
                <TableCell>
                  <StatusBadge
                    status={crop.isActive ? "active" : "inactive"}
                  />
                </TableCell>
                <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                  {formatDate(crop.createdAt)}
                </TableCell>
                <TableCell className="pr-5 text-right">
                  <RowActions crop={crop} {...actions} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="grid gap-3 p-4 xl:hidden">
        {crops.map((crop) => (
          <li
            key={crop._id}
            className="flex flex-wrap items-start gap-3 rounded-xl border border-line p-3"
          >
            <RemoteImage
              src={crop.image}
              alt={crop.name}
              className="size-11 shrink-0 rounded-lg"
            />
            <div className="min-w-0 flex-1 basis-40">
              <p className="truncate text-sm font-semibold text-ink">
                {crop.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {t(
                  crop.category === "Fruit"
                    ? "categoryFruit"
                    : crop.category === "Vegetable"
                      ? "categoryVegetable"
                      : crop.category === "Rice & Grain"
                        ? "categoryGrain"
                        : crop.category === "Fish"
                          ? "categoryFish"
                          : crop.category === "Honey & Dairy"
                            ? "categoryDairy"
                            : "categorySpice",
                )} · {crop.season}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={crop.isActive ? "active" : "inactive"}
                />
                <span className="text-[11px] text-muted-foreground">
                  {formatDate(crop.createdAt)}
                </span>
              </div>
            </div>
            <RowActions crop={crop} {...actions} />
          </li>
        ))}
      </ul>
    </>
  );
}
