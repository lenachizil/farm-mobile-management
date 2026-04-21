import { baseApi } from "../../api/baseApi";
import {
  getEntityCache,
  serializeCacheParams,
  setEntityCache,
} from "../sync/entityCache";
import type {
  CancelTaskRequest,
  CreateTaskRequest,
  QueryTasksParams,
  TaskResponse,
  UpdateTaskRequest,
  UpdateTaskStatusRequest,
} from "./taskTypes";

function getTasksListCacheKey(params?: QueryTasksParams): string {
  return `tasks:list:${serializeCacheParams(params)}`;
}

function getTaskDetailCacheKey(id: string): string {
  return `tasks:detail:${id}`;
}

export const taskApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTasks: builder.query<TaskResponse[], QueryTasksParams | void>({
      queryFn: async (params, _api, _extraOptions, baseQuery) => {
        const normalizedParams =
          (params ?? undefined) as QueryTasksParams | undefined;

        const result = await baseQuery({
          url: "/tasks",
          method: "GET",
          params: normalizedParams ? { ...normalizedParams } : undefined,
        });
        const cacheKey = getTasksListCacheKey(normalizedParams);

        if ("data" in result && result.data) {
          const data = result.data as TaskResponse[];
          await setEntityCache(cacheKey, data);
          return { data };
        }

        const cached = await getEntityCache<TaskResponse[]>(cacheKey);
        if (cached) {
          return { data: cached };
        }

        return {
          error:
            "error" in result
              ? (result.error as any)
              : ({ status: "FETCH_ERROR", error: "Could not load tasks" } as any),
        };
      },
      providesTags: ["Task"],
    }),

    getTaskById: builder.query<TaskResponse, string>({
      queryFn: async (id, _api, _extraOptions, baseQuery) => {
        const result = await baseQuery({
          url: `/tasks/${id}`,
          method: "GET",
        });
        const cacheKey = getTaskDetailCacheKey(id);

        if ("data" in result && result.data) {
          const data = result.data as TaskResponse;
          await setEntityCache(cacheKey, data);
          return { data };
        }

        const cached = await getEntityCache<TaskResponse>(cacheKey);
        if (cached) {
          return { data: cached };
        }

        return {
          error:
            "error" in result
              ? (result.error as any)
              : ({ status: "FETCH_ERROR", error: "Could not load task details" } as any),
        };
      },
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
