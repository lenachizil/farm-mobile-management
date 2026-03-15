import { baseApi } from "../../api/baseApi";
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
      query: (params) => ({
        url: "/resources",
        method: "GET",
        params: params ? { ...params } : undefined,
      }),
      providesTags: ["Resource"],
    }),

    getResourceById: builder.query<ResourceResponse, string>({
      query: (id) => ({
        url: `/resources/${id}`,
        method: "GET",
      }),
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
      query: ({ resourceId, params }) => ({
        url: `/resources/${resourceId}/movements`,
        method: "GET",
        params,
      }),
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
