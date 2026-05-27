import { baseApi } from "../../api/baseApi";
import type {
  SubdivisionResponse,
  CreateSubdivisionRequest,
  UpdateSubdivisionRequest,
  GetMySubdivisionsParams,
} from "./subdivisionTypes";

export const subdivisionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAvailableSubdivisions: builder.query<
      SubdivisionResponse[],
      GetMySubdivisionsParams | void
    >({
      query: (params) => ({
        url: "/farms/me/subdivisions/available",
        method: "GET",
        params: params?.activeOnly ? { activeOnly: true } : undefined,
      }),
      providesTags: ["Subdivision"],
    }),

    createSubdivision: builder.mutation<
      SubdivisionResponse,
      CreateSubdivisionRequest
    >({
      query: (body) => ({
        url: "/farms/me/subdivisions",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Subdivision"],
    }),

    getMySubdivisions: builder.query<
      SubdivisionResponse[],
      GetMySubdivisionsParams | void
    >({
      query: (params) => ({
        url: "/farms/me/subdivisions",
        method: "GET",
        params: params?.activeOnly ? { activeOnly: true } : undefined,
      }),
      providesTags: ["Subdivision"],
    }),

    getMySubdivisionById: builder.query<SubdivisionResponse, string>({
      query: (id) => ({
        url: `/farms/me/subdivisions/${id}`,
        method: "GET",
      }),
      providesTags: ["Subdivision"],
    }),

    updateSubdivision: builder.mutation<
      SubdivisionResponse,
      UpdateSubdivisionRequest
    >({
      query: ({ id, ...body }) => ({
        url: `/farms/me/subdivisions/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Subdivision"],
    }),
  }),
});

export const {
  useGetAvailableSubdivisionsQuery,
  useCreateSubdivisionMutation,
  useGetMySubdivisionsQuery,
  useGetMySubdivisionByIdQuery,
  useUpdateSubdivisionMutation,
} = subdivisionApi;