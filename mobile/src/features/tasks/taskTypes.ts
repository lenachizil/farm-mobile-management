export type TaskStatus = "NEW" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export type TaskUserSummary = {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
};

export type TaskResponse = {
  id: string;
  farmId: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  status: TaskStatus;
  assignedToId: string;
  createdById: string;
  completedAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  assignedTo: TaskUserSummary;
  createdBy: TaskUserSummary;
};

export type QueryTasksParams = {
  assignedToId?: string;
  status?: TaskStatus;
  isActive?: boolean;
};

export type CreateTaskRequest = {
  assignedToId: string;
  title: string;
  description?: string;
  dueDate?: string;
};

export type UpdateTaskRequest = {
  assignedToId?: string;
  title?: string;
  description?: string | null;
  dueDate?: string | null;
};

export type UpdateTaskStatusRequest = {
  status: TaskStatus;
};

export type CancelTaskRequest = {
  reason?: string;
};
