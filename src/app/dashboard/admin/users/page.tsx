"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { RefreshCw, Search, TriangleAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { cn } from "@/lib/utils";
import { RoleChangeDialog } from "@/components/dashboard/admin/users/role-change-dialog";
import { UsersTable } from "@/components/dashboard/admin/users/users-table";
import { VerifyOperatorDialog } from "@/components/dashboard/admin/users/verify-operator-dialog";
import {
  changeUserRole,
  listUsers,
  setOperatorVerified,
  type PlatformRole,
  type PlatformUser,
} from "@/lib/api";

const FILTERS: {
  label: "all" | "roleBuyer" | "roleOperator" | "roleAdmin";
  value: PlatformRole | undefined;
}[] = [
  { label: "all", value: undefined },
  { label: "roleBuyer", value: "user" },
  { label: "roleOperator", value: "operator" },
  { label: "roleAdmin", value: "admin" },
];

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "sortNewest" },
  { value: "createdAt:asc", label: "sortOldest" },
  { value: "name:asc", label: "sortName" },
] as const;

function messageFor(_error: unknown, fallback: string) {
  return fallback;
}

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl pt-5" aria-busy="true">
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      }
    >
      <AdminUsersContent />
    </Suspense>
  );
}

function AdminUsersContent() {
  const t = useTranslations("adminDashboard");
  const tCommon = useTranslations("common");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const query = searchParams.toString();
  const search = searchParams.get("search") ?? "";
  const role = searchParams.get("role") ?? undefined;
  const sortBy = searchParams.get("sortBy") ?? "createdAt";
  const sortOrder =
    searchParams.get("sortOrder") ?? (sortBy === "name" ? "asc" : "desc");
  const sortValue = `${sortBy}:${sortOrder}`;
  const selectedSort = SORT_OPTIONS.some((option) => option.value === sortValue)
    ? sortValue
    : "createdAt:desc";

  const [searchInput, setSearchInput] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setSearchInput(search);
  }

  const [users, setUsers] = useState<PlatformUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [target, setTarget] = useState<PlatformUser | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [currentUserIsSuperAdmin, setCurrentUserIsSuperAdmin] = useState(false);
  const [roleTarget, setRoleTarget] = useState<PlatformUser | null>(null);
  const [pendingRole, setPendingRole] = useState<PlatformRole | null>(null);
  const [changingRole, setChangingRole] = useState(false);

  const { data: session, isPending } = useSession();
  const sessionId = session?.user.id;
  const fetchKey = `${query}#${reloadKey}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = loadedKey !== fetchKey;

  const updateParams = useCallback(
    (
      changes: Record<string, string | null>,
      mode: "push" | "replace" = "push",
    ) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      }

      if (next.get("search")?.trim() === "") next.delete("search");
      if (next.get("role") === "") next.delete("role");
      if (
        next.get("sortBy") === "createdAt" &&
        next.get("sortOrder") === "desc"
      ) {
        next.delete("sortBy");
        next.delete("sortOrder");
      }
      if (next.get("sortBy") === "name" && next.get("sortOrder") === "asc") {
        next.delete("sortOrder");
      }

      const nextQuery = next.toString();
      const url = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      const current = searchParams.toString();
      if (url === (current ? `${pathname}?${current}` : pathname)) return;
      if (mode === "replace") router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => {
      updateParams({ search: trimmed || null }, "replace");
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  useEffect(() => {
    if (isPending || !sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const params = new URLSearchParams(query);
        const data = await listUsers({
          search: params.get("search") || undefined,
          role: params.get("role") || undefined,
          sortBy: params.get("sortBy") || undefined,
          sortOrder: params.get("sortOrder") || undefined,
        });
        if (!cancelled) {
          setUsers(data.users);
          setCurrentUserIsSuperAdmin(data.currentUserIsSuperAdmin);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(messageFor(loadError, t("couldNotLoadUsers")));
        }
      } finally {
        if (!cancelled) setLoadedKey(fetchKey);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchKey, isPending, query, sessionId, t]);

  const refresh = () => setReloadKey((key) => key + 1);
  const chooseFilter = (value: PlatformRole | undefined) => {
    if ((value ?? null) === (role ?? null)) return;
    updateParams({ role: value ?? null });
  };

  const clearFilters = () => {
    updateParams(
      { search: null, role: null, sortBy: null, sortOrder: null },
    );
  };

  const hasFilters =
    !!search ||
    !!role ||
    sortBy !== "createdAt" ||
    sortOrder !== "desc";

  const confirmVerification = async () => {
    if (!target) return;
    setVerifying(true);
    try {
      const nextVerified = !target.isVerified;
      await setOperatorVerified(target.id, nextVerified);
      toast.success(nextVerified ? t("operatorVerified") : t("operatorUnverified"));
      setTarget(null);
      refresh();
    } catch (verifyError) {
      toast.error(messageFor(verifyError, t("couldNotUpdateAccount")));
    } finally {
      setVerifying(false);
    }
  };

  const currentUserId = session?.user.id;

  const requestRoleChange = (user: PlatformUser, nextRole: PlatformRole) => {
    if (nextRole === user.role) return;
    if (!currentUserIsSuperAdmin) {
      const superAdmin = users?.find((u) => u.isSuperAdmin);
      toast.error(
        superAdmin
          ? t("onlySuperAdminWithEmail", { email: superAdmin.email })
          : t("onlySuperAdmin"),
      );
      return;
    }
    setRoleTarget(user);
    setPendingRole(nextRole);
  };

  const closeRoleDialog = () => {
    if (changingRole) return;
    setRoleTarget(null);
    setPendingRole(null);
  };

  const confirmRoleChange = async () => {
    if (!roleTarget || !pendingRole) return;
    setChangingRole(true);
    try {
      await changeUserRole(roleTarget.id, pendingRole);
      toast.success(
        t("roleChangedToast", {
          name: roleTarget.name,
          role: tCommon(
            pendingRole === "user"
              ? "roleBuyer"
              : pendingRole === "operator"
                ? "roleOperator"
                : "roleAdmin",
          ),
        }),
      );
      setRoleTarget(null);
      setPendingRole(null);
      refresh();
    } catch (changeError) {
      toast.error(messageFor(changeError, t("couldNotChangeRole")));
    } finally {
      setChangingRole(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("users")}
        description={t("usersDescription")}
      />

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("searchUsers")}
            aria-label={t("searchUsers")}
            className="h-10 border-line bg-card pl-9"
          />
        </div>
        <Select
          value={selectedSort}
          onValueChange={(value) => {
            if (!value) return;
            const [nextSortBy, nextSortOrder] = value.split(":");
            updateParams({
              sortBy:
                nextSortBy === "createdAt" && nextSortOrder === "desc"
                  ? null
                  : nextSortBy,
              sortOrder:
                (nextSortBy === "createdAt" && nextSortOrder === "desc") ||
                (nextSortBy === "name" && nextSortOrder === "asc")
                  ? null
                  : nextSortOrder,
            });
          }}
        >
          <SelectTrigger className="h-10 w-full bg-card sm:w-48" aria-label={t("sortUsers")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {t(option.label)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label={t("filterByRole")}>
        {FILTERS.map((filter) => {
          const active =
            filter.value === undefined
              ? searchParams.get("role") === null
              : filter.value === role;
          return (
            <button
              key={filter.label}
              type="button"
              aria-pressed={active}
              onClick={() => chooseFilter(filter.value)}
              className={cn(
                "h-8 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-card text-muted-foreground hover:border-brand-700/40 hover:text-brand-900",
              )}
            >
              {filter.label === "all" ? tCommon("all") : tCommon(filter.label)}
            </button>
          );
        })}
        {hasFilters ? (
          <Button
            variant="ghost"
            onClick={clearFilters}
            className="h-8 px-2 text-xs text-muted-foreground"
          >
            {t("clearFilters")}
          </Button>
        ) : null}
      </div>

      {users !== null && !currentUserIsSuperAdmin ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {t("superAdminNote")}
        </p>
      ) : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        {loading ? (
          <div aria-busy="true" aria-label={t("loadingUsers")} className="p-4 lg:p-5">
            <div className="grid gap-3 lg:hidden" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2.5 rounded-xl border border-line p-3">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 lg:block">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-40 max-w-full" />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
                <Skeleton className="hidden h-5 w-16 rounded-full sm:block" />
              </div>
            ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive-soft">
              <TriangleAlert aria-hidden className="size-5 text-destructive" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              {t("usersDidNotLoad")}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={refresh} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              {t("tryAgain")}
            </Button>
          </div>
        ) : users && users.length === 0 ? (
          <EmptyState
            icon={Users}
            title={t("noAccountsMatch")}
            description={t("noAccountsDescription")}
            action={
              <Button variant="outline" onClick={() => chooseFilter(undefined)} className="h-9 text-[13px]">
                {t("showAllUsers")}
              </Button>
            }
          />
        ) : users ? (
          <UsersTable
            users={users}
            currentUserId={currentUserId}
            onRequestChangeRole={requestRoleChange}
            onToggleVerify={setTarget}
          />
        ) : null}
      </div>

      <VerifyOperatorDialog
        target={target}
        verifying={verifying}
        onClose={() => setTarget(null)}
        onConfirm={() => void confirmVerification()}
      />

      <RoleChangeDialog
        target={roleTarget}
        pendingRole={pendingRole}
        changing={changingRole}
        onClose={closeRoleDialog}
        onConfirm={() => void confirmRoleChange()}
      />
    </div>
  );
}
