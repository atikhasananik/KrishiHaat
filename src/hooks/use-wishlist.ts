"use client";

import { useContext } from "react";
import {
  WishlistContext,
  type WishlistState,
} from "@/components/wishlist/wishlist-provider";

/**
 * Shared wishlist state from WishlistProvider: saved batch IDs, total
 * count, and optimistic toggle/remove actions. Inert (empty) unless a
 * buyer is signed in.
 */
export function useWishlist(): WishlistState {
  return useContext(WishlistContext);
}
