import type { NotificationResponse, NotificationType } from "./notificationTypes";

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  LOW_STOCK: "Alertă stoc",
  TASK_ASSIGNED: "Sarcină nouă",
  TASK_UPDATED: "Actualizare sarcină",
  GENERAL: "Informare",
};

export const NOTIFICATION_TYPE_ICONS: Record<NotificationType, string> = {
  LOW_STOCK: "alert-outline",
  TASK_ASSIGNED: "checkbox-marked-outline",
  TASK_UPDATED: "clipboard-text-clock-outline",
  GENERAL: "information-outline",
};

export function getNotificationIconColor(type: NotificationType) {
  if (type === "LOW_STOCK") return "#D9534F";
  if (type === "TASK_ASSIGNED") return "#3D6B48";
  if (type === "TASK_UPDATED") return "#5E9B6F";
  return "#5F6F63";
}

export function getNotificationBgColor(type: NotificationType) {
  if (type === "LOW_STOCK") return "#FFF2F2";
  if (type === "TASK_ASSIGNED") return "#F1F8F2";
  if (type === "TASK_UPDATED") return "#EDF6F0";
  return "#F4F4F4";
}

export function formatRelativeTime(dateString: string) {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = Math.max(0, now - then);

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Acum";
  if (minutes < 60) return `Acum ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Acum ${hours} or${hours === 1 ? "ă" : "e"}`;

  const days = Math.floor(hours / 24);
  if (days === 1) return "Ieri";
  if (days < 7) return `Acum ${days} zile`;

  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

export function getDayGroupLabel(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();

  const sameDate =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDate) return "ASTĂZI";

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  if (isYesterday) return "IERI";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

export function groupNotificationsByDay(notifications: NotificationResponse[]) {
  const groups = new Map<string, NotificationResponse[]>();

  notifications.forEach((item) => {
    const key = getDayGroupLabel(item.createdAt);
    const current = groups.get(key) ?? [];
    current.push(item);
    groups.set(key, current);
  });

  return Array.from(groups.entries()).map(([label, items]) => ({
    label,
    items,
  }));
}
