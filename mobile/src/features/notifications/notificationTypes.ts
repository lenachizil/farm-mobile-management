import type { ResourceResponse } from "../resources/resourceTypes";

export type NotificationType =
  | "LOW_STOCK"
  | "TASK_ASSIGNED"
  | "TASK_UPDATED"
  | "GENERAL";

export type NotificationTargetType = "RESOURCE" | "TASK" | "CROP" | "GENERAL";

export type NotificationResponse = {
  id: string;
  userId: string;
  farmId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  targetType: NotificationTargetType;
  resourceId: string | null;
  cropId: string | null;
  createdAt: string;
  resource?: ResourceResponse | null;
  crop?: {
    id: string;
    name: string;
    variety: string | null;
    unit: string;
  } | null;
};

export type NotificationsQueryParams = {
  unreadOnly?: boolean;
};

export type MarkAllReadResponse = {
  count: number;
};
