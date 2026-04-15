import { baseApi } from "../../api/baseApi";
import type {
  AnimalProductionReportResponse,
  CropProductionReportResponse,
  QueryAnimalsProductionReportParams,
  QueryCropsProductionReportParams,
  QueryResourcesMovementReportParams,
  ResourceMovementReportResponse,
} from "./reportTypes";

export const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCropsProductionReport: builder.query<
      CropProductionReportResponse,
      QueryCropsProductionReportParams
    >({
      keepUnusedDataFor: 3600,
      query: (params) => ({
        url: "/reports/crops-production",
        method: "GET",
        params,
      }),
    }),

    getAnimalsProductionReport: builder.query<
      AnimalProductionReportResponse,
      QueryAnimalsProductionReportParams
    >({
      keepUnusedDataFor: 3600,
      query: (params) => ({
        url: "/reports/animals-production",
        method: "GET",
        params,
      }),
    }),

    getResourcesMovementReport: builder.query<
      ResourceMovementReportResponse,
      QueryResourcesMovementReportParams
    >({
      keepUnusedDataFor: 3600,
      query: (params) => ({
        url: "/reports/resources-consumption",
        method: "GET",
        params,
      }),
    }),
  }),
});

export const {
  useLazyGetCropsProductionReportQuery,
  useLazyGetAnimalsProductionReportQuery,
  useLazyGetResourcesMovementReportQuery,
} = reportApi;
