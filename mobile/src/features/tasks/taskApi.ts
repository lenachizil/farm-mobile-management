import { baseApi } from "../../api/baseApi";
import type {
  CancelTaskRequest,
  CreateTaskRequest,
  QueryTasksParams,
  TaskResponse,
  UpdateTaskRequest,
  UpdateTaskStatusRequest,
} from "./taskTypes";

export const taskApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTasks: builder.query<TaskResponse[], QueryTasksParams | void>({
      query: (params) => ({
        url: "/tasks",
        method: "GET",
        params: params ? { ...params } : undefined,
      }),
      providesTags: ["Task"],
    }),

    getTaskById: builder.query<TaskResponse, string>({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: "GET",
      }),
      providesTags: ["Task"],
    }),

    createTask: builder.mutation<TaskResponse, CreateTaskRequest>({
      query: (body) => ({
        url: "/tasks",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Task", "Notification"],
    }),

    updateTask: builder.mutation<TaskResponse, { id: string; data: UpdateTaskRequest }>({
      query: ({ id, data }) => ({
        url: `/tasks/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Task", "Notification"],
    }),

    updateTaskStatus: builder.mutation<
      TaskResponse,
      { id: string; data: UpdateTaskStatusRequest }
    >({
      query: ({ id, data }) => ({
        url: `/tasks/${id}/status`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Task", "Notification"],
    }),

    cancelTask: builder.mutation<
      TaskResponse,
      { id: string; data?: CancelTaskRequest }
    >({
      query: ({ id, data }) => ({
        url: `/tasks/${id}/cancel`,
        method: "PATCH",
        body: data ?? {},
      }),
      invalidatesTags: ["Task", "Notification"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useCancelTaskMutation,
} = taskApi;
