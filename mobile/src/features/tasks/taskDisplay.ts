import type { TaskResponse, TaskStatus } from "./taskTypes";

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  NEW: "Nouă",
  IN_PROGRESS: "În lucru",
  COMPLETED: "Finalizată",
  CANCELLED: "Anulată",
};

export const TASK_STATUS_ICONS: Record<TaskStatus, string> = {
  NEW: "clipboard-plus-outline",
  IN_PROGRESS: "progress-clock",
  COMPLETED: "check-circle-outline",
  CANCELLED: "close-circle-outline",
};

export const TASK_STATUS_FILTERS: Array<{ id: "all" | TaskStatus; label: string }> = [
  { id: "all", label: "Toate" },
  { id: "NEW", label: "Noi" },
  { id: "IN_PROGRESS", label: "În lucru" },
  { id: "COMPLETED", label: "Finalizate" },
  { id: "CANCELLED", label: "Anulate" },
];

export function getTaskStatusIconColor(status: TaskStatus) {
  if (status === "NEW") return "#3D6B48";
  if (status === "IN_PROGRESS") return "#D7A53D";
  if (status === "COMPLETED") return "#2F6A46";
  return "#D9534F";
}

export function getTaskStatusBgColor(status: TaskStatus) {
  if (status === "NEW") return "#F1F8F2";
  if (status === "IN_PROGRESS") return "#FFF8E8";
  if (status === "COMPLETED") return "#EEF7F1";
  return "#FFF2F2";
}

export function formatTaskDate(dateString: string | null) {
  if (!dateString) return "Fără termen";

  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

export function formatTaskParticipant(task: TaskResponse) {
  return `${task.assignedTo.firstName} ${task.assignedTo.lastName}`;
}
