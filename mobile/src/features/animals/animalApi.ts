import { baseApi } from "../../api/baseApi";
import type {
  AnimalResponse,
  CreateAnimalRequest,
  UpdateAnimalRequest,
  AnimalLogResponse,
  AnimalLogDetailResponse,
  CreateAnimalLogRequest,
  UpdateAnimalLogRequest,
  QueryAnimalLogsParams,
  AnimalProductionResponse,
  AnimalProductionDetailResponse,
  CreateAnimalProductionRequest,
  UpdateAnimalProductionRequest,
  QueryAnimalProductionsParams,
} from "./animalTypes";

export const animalApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createAnimal: builder.mutation<AnimalResponse, CreateAnimalRequest>({
      query: (body) => ({
        url: "/animals",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Animal"],
    }),

    getMyAnimals: builder.query<AnimalResponse[], void>({
      query: () => ({
        url: "/animals",
        method: "GET",
      }),
      providesTags: ["Animal"],
    }),

    getAnimalByQr: builder.query<AnimalResponse, string>({
      query: (value) => ({
        url: "/animals/by-qr",
        method: "GET",
        params: { value },
      }),
      providesTags: ["Animal"],
    }),

    getAnimalById: builder.query<AnimalResponse, string>({
      query: (id) => ({
        url: `/animals/${id}`,
        method: "GET",
      }),
      providesTags: ["Animal"],
    }),

    updateAnimal: builder.mutation<AnimalResponse, UpdateAnimalRequest>({
      query: ({ id, ...body }) => ({
        url: `/animals/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Animal"],
    }),

    archiveAnimal: builder.mutation<AnimalResponse, string>({
      query: (id) => ({
        url: `/animals/${id}/archive`,
        method: "PATCH",
      }),
      invalidatesTags: ["Animal"],
    }),

    createAnimalLog: builder.mutation<
      AnimalLogResponse,
      { animalId: string; data: CreateAnimalLogRequest }
    >({
      query: ({ animalId, data }) => ({
        url: `/animals/${animalId}/logs`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Animal"],
    }),

    getAnimalLogs: builder.query<
      AnimalLogResponse[],
      { animalId: string; params?: QueryAnimalLogsParams }
    >({
      query: ({ animalId, params }) => ({
        url: `/animals/${animalId}/logs`,
        method: "GET",
        params,
      }),
      providesTags: ["Animal"],
    }),

    getAnimalLogById: builder.query<AnimalLogDetailResponse, string>({
      query: (logId) => ({
        url: `/animals/logs/${logId}`,
        method: "GET",
      }),
      providesTags: ["Animal"],
    }),

    updateAnimalLog: builder.mutation<
      AnimalLogResponse,
      UpdateAnimalLogRequest
    >({
      query: ({ id, ...body }) => ({
        url: `/animals/logs/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Animal"],
    }),

    deleteAnimalLog: builder.mutation<void, string>({
      query: (logId) => ({
        url: `/animals/logs/${logId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Animal"],
    }),

    createAnimalProduction: builder.mutation<
      AnimalProductionResponse,
      { animalId: string; data: CreateAnimalProductionRequest }
    >({
      query: ({ animalId, data }) => ({
        url: `/animals/${animalId}/productions`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Animal", "AnimalProduction"],
    }),

    getAnimalProductions: builder.query<
      AnimalProductionResponse[],
      { animalId: string; params?: QueryAnimalProductionsParams }
    >({
      query: ({ animalId, params }) => ({
        url: `/animals/${animalId}/productions`,
        method: "GET",
        params,
      }),
      providesTags: ["AnimalProduction"],
    }),

    getAnimalProductionById: builder.query<AnimalProductionDetailResponse, string>({
      query: (productionId) => ({
        url: `/animals/productions/${productionId}`,
        method: "GET",
      }),
      providesTags: ["AnimalProduction"],
    }),

    updateAnimalProduction: builder.mutation<
      AnimalProductionResponse,
      UpdateAnimalProductionRequest
    >({
      query: ({ id, ...body }) => ({
        url: `/animals/productions/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Animal", "AnimalProduction"],
    }),

    deleteAnimalProduction: builder.mutation<void, string>({
      query: (productionId) => ({
        url: `/animals/productions/${productionId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Animal", "AnimalProduction"],
    }),
  }),
});

export const {
  useCreateAnimalMutation,
  useGetMyAnimalsQuery,
  useGetAnimalByIdQuery,
  useGetAnimalByQrQuery,
  useLazyGetAnimalByQrQuery,
  useUpdateAnimalMutation,
  useArchiveAnimalMutation,
  useCreateAnimalLogMutation,
  useGetAnimalLogsQuery,
  useGetAnimalLogByIdQuery,
  useUpdateAnimalLogMutation,
  useDeleteAnimalLogMutation,
  useCreateAnimalProductionMutation,
  useGetAnimalProductionsQuery,
  useGetAnimalProductionByIdQuery,
  useUpdateAnimalProductionMutation,
  useDeleteAnimalProductionMutation,
} = animalApi;
