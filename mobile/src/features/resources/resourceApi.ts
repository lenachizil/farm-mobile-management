import { baseApi } from "../../api/baseApi";
import {
  getEntityCache,
  serializeCacheParams,
  setEntityCache,
} from "../sync/entityCache";
import type {
  CreateResourceMovementRequest,
  CreateResourceRequest,
  QueryResourceMovementsParams,
  QueryResourcesParams,
  ResourceMovementCreateResponse,
  ResourceMovementResponse,
  ResourceResponse,
  UpdateResourceRequest,
} from "./resourceTypes";

function getResourcesListCacheKey(params?: QueryResourcesParams): string {
  return `resources:list:${serializeCacheParams(params)}`;
}

function getResourceDetailCacheKey(id: string): string {
  return `resources:detail:${id}`;
}

function getResourceMovementsCacheKey(
  resourceId: string,
  params?: QueryResourceMovementsParams,
): string {
  return `resources:movements:${resourceId}:${serializeCacheParams(params)}`;
}

export const resourceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createResource: builder.mutation<ResourceResponse, CreateResourceRequest>({
      query: (body) => ({
        url: "/resources",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Resource"],
    }),

    getResources: builder.query<ResourceResponse[], QueryResourcesParams | void>({
      queryFn: async (params, _api, _extraOptions, baseQuery) => {
        const normalizedParams =
          (params ?? undefined) as QueryResourcesParams | undefined;

        const request = {
          url: "/resources",
          method: "GET",
          params: normalizedParams ? { ...normalizedParams } : undefined,
        } as const;

        const result = await baseQuery(request);
        const cacheKey = getResourcesListCacheKey(normalizedParams);

        if ("data" in result && result.data) {
          const data = result.data as ResourceResponse[];
          await setEntityCache(cacheKey, data);
          return { data };
        }

        const cached = await getEntityCache<ResourceResponse[]>(cacheKey);
        if (cached) {
          return { data: cached };
        }

        return {
          error:
            "error" in result
              ? (result.error as any)
              : ({ status: "FETCH_ERROR", error: "Could not load resources" } as any),
        };
      },
      providesTags: ["Resource"],
    }),

    getResourceById: builder.query<ResourceResponse, string>({
      queryFn: async (id, _api, _extraOptions, baseQuery) => {
        const request = {
          url: `/resources/${id}`,
          method: "GET",
        } as const;

        const result = await baseQuery(request);
        const cacheKey = getResourceDetailCacheKey(id);

        if ("data" in result && result.data) {
          const data = result.data as ResourceResponse;
          await setEntityCache(cacheKey, data);
          return { data };
        }

        const cached = await getEntityCache<ResourceResponse>(cacheKey);
        if (cached) {
          return { data: cached };
        }

        return {
          error:
            "error" in result
              ? (result.error as any)
              : ({ status: "FETCH_ERROR", error: "Could not load resource detail" } as any),
        };
      },
      providesTags: ["Resource"],
    }),

    updateResource: builder.mutation<ResourceResponse, UpdateResourceRequest>({
      query: ({ id, ...body }) => ({
        url: `/resources/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Resource"],
    }),

    archiveResource: builder.mutation<ResourceResponse, string>({
      query: (id) => ({
        url: `/resources/${id}/archive`,
        method: "PATCH",
      }),
      invalidatesTags: ["Resource"],
    }),

    createResourceMovement: builder.mutation<
      ResourceMovementCreateResponse,
      { resourceId: string; data: CreateResourceMovementRequest }
    >({
      query: ({ resourceId, data }) => ({
        url: `/resources/${resourceId}/movements`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Resource", "Notification"],
    }),

    getResourceMovements: builder.query<
      ResourceMovementResponse[],
      { resourceId: string; params?: QueryResourceMovementsParams }
    >({
      queryFn: async ({ resourceId, params }, _api, _extraOptions, baseQuery) => {
        const request = {
          url: `/resources/${resourceId}/movements`,
          method: "GET",
          params,
        } as const;

        const result = await baseQuery(request);
        const cacheKey = getResourceMovementsCacheKey(resourceId, params);

        if ("data" in result && result.data) {
          const data = result.data as ResourceMovementResponse[];
          await setEntityCache(cacheKey, data);
          return { data };
        }

        const cached = await getEntityCache<ResourceMovementResponse[]>(cacheKey);
        if (cached) {
          return { data: cached };
        }

        return {
          error:
            "error" in result
              ? (result.error as any)
              : ({ status: "FETCH_ERROR", error: "Could not load resource movements" } as any),
        };
      },
      providesTags: ["Resource"],
    }),
  }),
});

export const {
  useCreateResourceMutation,
  useGetResourcesQuery,
  useGetResourceByIdQuery,
  useUpdateResourceMutation,
  useArchiveResourceMutation,
  useCreateResourceMovementMutation,
  useGetResourceMovementsQuery,
} = resourceApi;
