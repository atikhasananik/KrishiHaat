"use client";

import { useContext } from "react";
import {
  NotificationContext,
  type NotificationsState,
} from "@/components/notifications/notification-provider";

/**
 * Shared notification state + actions from NotificationProvider.
 * Every consumer (navbar bell, dropdown, dashboard header, future
 * notifications page) reads the same store, so updates from polling,
 * mark-read, or delete appear everywhere at once.
 */
export function useNotifications(): NotificationsState {
  return useContext(NotificationContext);
}
