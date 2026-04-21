import { baseApi } from "../../api/baseApi";
import {
  getEntityCache,
  serializeCacheParams,
  setEntityCache,
} from "../sync/entityCache";
import type {
  CropDetails,
  CropLog,
  CropSummary,
  CreateCropLogPayload,
  CreateCropPayload,
  CreateHarvestEntryPayload,
  HarvestEntry,
  QueryCropLogsParams,
  QueryCropsParams,
  QueryHarvestEntriesParams,
  UpdateCropLogPayload,
  UpdateCropPayload,
  UpdateHarvestEntryPayload,
} from "./cropTypes";

function getCropsListCacheKey(params?: QueryCropsParams): string {
  return `crops:list:${serializeCacheParams(params)}`;
}

function getCropDetailCacheKey(cropId: string): string {
  return `crops:detail:${cropId}`;
}

export const cropApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCrops: builder.query<CropSummary[], QueryCropsParams | void>({
      queryFn: async (params, _api, _extraOptions, baseQuery) => {
        const normalizedParams = (params ?? undefined) as
          | QueryCropsParams
          | undefined;

        const request = {
          url: "/crops",
          method: "GET",
          params: normalizedParams ? { ...normalizedParams } : undefined,
        } as const;

        const result = await baseQuery(request);
        const cacheKey = getCropsListCacheKey(normalizedParams);

        if ("data" in result && result.data) {
          const data = result.data as CropSummary[];
          await setEntityCache(cacheKey, data);
          return { data };
        }

        const cached = await getEntityCache<CropSummary[]>(cacheKey);
        if (cached) {
          return { data: cached };
        }

        return {
          error:
            "error" in result
              ? (result.error as any)
              : ({ status: "FETCH_ERROR", error: "Could not load crops" } as any),
        };
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map((crop) => ({ type: "Crops" as const, id: crop.id })),
              { type: "Crops" as const, id: "LIST" },
            ]
          : [{ type: "Crops" as const, id: "LIST" }],
    }),

    getCropById: builder.query<CropDetails, string>({
      queryFn: async (cropId, _api, _extraOptions, baseQuery) => {
        const result = await baseQuery({
          url: `/crops/${cropId}`,
          method: "GET",
        });
        const cacheKey = getCropDetailCacheKey(cropId);

        if ("data" in result && result.data) {
          const data = result.data as CropDetails;
          await setEntityCache(cacheKey, data);
          return { data };
        }

        const cached = await getEntityCache<CropDetails>(cacheKey);
        if (cached) {
          return { data: cached };
        }

        return {
          error:
            "error" in result
              ? (result.error as any)
              : ({ status: "FETCH_ERROR", error: "Could not load crop detail" } as any),
        };
      },
      providesTags: (_result, _error, cropId) => [
        { type: "Crops", id: cropId },
      ],
    }),

    createCrop: builder.mutation<CropSummary, CreateCropPayload>({
      query: (body) => ({
        url: "/crops",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Crops", id: "LIST" }],
    }),

    updateCrop: builder.mutation<
      CropSummary,
      { cropId: string; data: UpdateCropPayload }
    >({
      query: ({ cropId, data }) => ({
        url: `/crops/${cropId}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_result, _error, { cropId }) => [
        { type: "Crops", id: cropId },
        { type: "Crops", id: "LIST" },
      ],
    }),

    archiveCrop: builder.mutation<CropSummary, string>({
      query: (cropId) => ({
        url: `/crops/${cropId}/archive`,
        method: "PATCH",
      }),
      invalidatesTags: (_result, _error, cropId) => [
        { type: "Crops", id: cropId },
        { type: "Crops", id: "LIST" },
      ],
    }),

    getCropLogs: builder.query<
      CropLog[],
      { cropId: string; params?: QueryCropLogsParams }
    >({
      query: ({ cropId, params }) => ({
        url: `/crops/${cropId}/logs`,
        method: "GET",
        params,
      }),
      providesTags: (_result, _error, { cropId }) => [
        { type: "CropLogs", id: `LIST-${cropId}` },
      ],
    }),

    getCropLogById: builder.query<CropLog, string>({
      query: (logId) => ({
        url: `/crops/logs/${logId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, logId) => [
        { type: "CropLogs", id: logId },
      ],
    }),

    createCropLog: builder.mutation<
      CropLog,
      { cropId: string; data: CreateCropLogPayload }
    >({
      query: ({ cropId, data }) => ({
        url: `/crops/${cropId}/logs`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { cropId }) => [
        { type: "CropLogs", id: `LIST-${cropId}` },
        { type: "Crops", id: cropId },
      ],
    }),

    updateCropLog: builder.mutation<
      CropLog,
      { logId: string; cropId: string; data: UpdateCropLogPayload }
    >({
      query: ({ logId, data }) => ({
        url: `/crops/logs/${logId}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_result, _error, { logId, cropId }) => [
        { type: "CropLogs", id: logId },
        { type: "CropLogs", id: `LIST-${cropId}` },
        { type: "Crops", id: cropId },
      ],
    }),

    deleteCropLog: builder.mutation<CropLog, { logId: string; cropId: string }>({
      query: ({ logId }) => ({
        url: `/crops/logs/${logId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { cropId, logId }) => [
        { type: "CropLogs", id: logId },
        { type: "CropLogs", id: `LIST-${cropId}` },
        { type: "Crops", id: cropId },
      ],
    }),

    getHarvestEntries: builder.query<
      HarvestEntry[],
      { cropId: string; params?: QueryHarvestEntriesParams }
    >({
      query: ({ cropId, params }) => ({
        url: `/crops/${cropId}/harvest-entries`,
        method: "GET",
        params,
      }),
      providesTags: (_result, _error, { cropId }) => [
        { type: "HarvestEntries", id: `LIST-${cropId}` },
      ],
    }),

    getHarvestEntryById: builder.query<HarvestEntry, string>({
      query: (entryId) => ({
        url: `/crops/harvest-entries/${entryId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, entryId) => [
        { type: "HarvestEntries", id: entryId },
      ],
    }),

    createHarvestEntry: builder.mutation<
      HarvestEntry,
      { cropId: string; data: CreateHarvestEntryPayload }
    >({
      query: ({ cropId, data }) => ({
        url: `/crops/${cropId}/harvest-entries`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { cropId }) => [
        { type: "HarvestEntries", id: `LIST-${cropId}` },
        { type: "Crops", id: cropId },
      ],
    }),

    updateHarvestEntry: builder.mutation<
      HarvestEntry,
      { entryId: string; cropId: string; data: UpdateHarvestEntryPayload }
    >({
      query: ({ entryId, data }) => ({
        url: `/crops/harvest-entries/${entryId}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_result, _error, { entryId, cropId }) => [
        { type: "HarvestEntries", id: entryId },
        { type: "HarvestEntries", id: `LIST-${cropId}` },
        { type: "Crops", id: cropId },
      ],
    }),

    deleteHarvestEntry: builder.mutation<
      HarvestEntry,
      { entryId: string; cropId: string }
    >({
      query: ({ entryId }) => ({
        url: `/crops/harvest-entries/${entryId}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { entryId, cropId }) => [
        { type: "HarvestEntries", id: entryId },
        { type: "HarvestEntries", id: `LIST-${cropId}` },
        { type: "Crops", id: cropId },
      ],
    }),
  }),
});

export const {
  useGetCropsQuery,
  useGetCropByIdQuery,
  useCreateCropMutation,
  useUpdateCropMutation,
  useArchiveCropMutation,

  useGetCropLogsQuery,
  useGetCropLogByIdQuery,
  useCreateCropLogMutation,
  useUpdateCropLogMutation,
  useDeleteCropLogMutation,

  useGetHarvestEntriesQuery,
  useGetHarvestEntryByIdQuery,
  useCreateHarvestEntryMutation,
  useUpdateHarvestEntryMutation,
  useDeleteHarvestEntryMutation,
} = cropApi;