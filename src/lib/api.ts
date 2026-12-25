/**
 * Single client fetch entry point for the whole app (facade).
 * Domain modules live in ./api/* so imports stay `@/lib/api` everywhere;
 * the fetch/token core is ./api/client. Do not scatter direct fetch calls.
 */
export {
  API_BASE_URL,
  ApiError,
  apiFetch,
  clearApiToken,
  primeApiToken,
} from "./api/client";
export * from "./api/crops";
export * from "./api/batches";
export * from "./api/users";
export * from "./api/stats";
export * from "./api/orders";
export * from "./api/payments";
export * from "./api/reviews";
export * from "./api/notifications";
export * from "./api/wishlist";
