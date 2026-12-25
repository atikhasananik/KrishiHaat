"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { useWishlist } from "@/hooks/use-wishlist";
import { useSession } from "@/lib/auth/auth-client";
import { toNavbarUser } from "@/lib/auth/auth-utils";
import { cn } from "@/lib/utils";

/**
 * Heart toggle for a batch card / detail page. Filled when saved,
 * outline when not; one shared store (WishlistProvider) keeps every
 * surface in sync. Anonymous visitors are sent to login with a
 * returnTo (existing auth behavior); operators/admins never see it.
 * Pending clicks are ignored so a batch can't be double-toggled.
 */
export function WishlistButton({
  batchId,
  className,
}: {
  batchId: string;
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const { savedIds, toggle } = useWishlist();
  const [pending, setPending] = useState(false);

  if (isPending) return null;
  const role = session ? toNavbarUser(session.user).role : null;
  if (session && role !== "user") return null;

  const saved = savedIds.has(batchId);
  const label = saved ? "Remove from wishlist" : "Save to wishlist";

  const handleClick = async () => {
    if (pending) return;
    if (!session) {
      const returnTo = pathname ?? "/";
      router.push(`/login?returnTo=${encodeURIComponent(returnTo)}`);
      return;
    }
    setPending(true);
    try {
      await toggle(batchId);
      toast.success(
        saved ? "Removed from your wishlist." : "Saved to your wishlist.",
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not update your wishlist. Try again.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={saved}
      disabled={pending}
      onClick={() => void handleClick()}
      className={cn(
        "flex size-9 items-center justify-center rounded-full bg-card/95 shadow-sm ring-1 ring-line transition-transform duration-150 hover:scale-105 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none disabled:opacity-70 motion-reduce:transition-none motion-reduce:hover:scale-100",
        className,
      )}
    >
      {pending ? (
        <Loader2
          aria-hidden
          className="size-4 animate-spin text-brand-900 motion-reduce:animate-none"
        />
      ) : (
        <Heart
          aria-hidden
          className={cn(
            "size-4.5",
            saved
              ? "fill-destructive text-destructive"
              : "text-brand-900",
          )}
          strokeWidth={saved ? 0 : 1.8}
        />
      )}
    </button>
  );
}
