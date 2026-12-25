import { apiFetch, queryString } from "./client";

export const NOTIFICATION_TYPES = [
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PAYMENT_SUCCESS",
  "ORDER_DISPATCHED",
  "ORDER_DELIVERED",
  "REVIEW_RECEIVED",
  "BATCH_APPROVED",
  "BATCH_REJECTED",
  "WISHLIST_SAVED",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationEntityType = "order" | "payment" | "batch" | "review";

/** Personal notification DTO (recipient identity comes from the token). */
export interface Notification {
  _id: string;
  recipientId: string;
  recipientRole: "user" | "operator" | "admin";
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  entityType: NotificationEntityType;
  entityId: string | null;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPage {
  notifications: Notification[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  unreadCount: number;
}

export type NotificationListFilter = "all" | "unread";

export function listNotifications(
  filter: NotificationListFilter = "all",
  page = 1,
  limit = 20,
) {
  return apiFetch<NotificationPage>(
    `/notifications${queryString({ filter, page, limit })}`,
  );
}

export function getUnreadNotificationCount() {
  return apiFetch<{ unreadCount: number }>("/notifications/unread-count");
}

/** Scoped to the authenticated recipient server-side; 404 if not owned. */
export function markNotificationRead(id: string) {
  return apiFetch<Notification>(`/notifications/${id}/read`, {
    method: "PATCH",
  });
}

export function markAllNotificationsRead() {
  return apiFetch<{ updatedCount: number }>("/notifications/read-all", {
    method: "PATCH",
  });
}

export function deleteNotification(id: string) {
  return apiFetch<{ deletedCount: number }>(`/notifications/${id}`, {
    method: "DELETE",
  });
}
