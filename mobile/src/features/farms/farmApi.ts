import { baseApi } from "../../api/baseApi";
import type {
  FarmResponse,
  CreateFarmRequest,
  UpdateFarmRequest,
} from "./farmTypes";

export const farmApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createFarm: builder.mutation<FarmResponse, CreateFarmRequest>({
      query: (body) => ({
        url: "/farms",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Farm", "Me"],
    }),

    getMyFarm: builder.query<FarmResponse, void>({
      query: () => ({
        url: "/farms/me",
        method: "GET",
      }),
      providesTags: ["Farm"],
    }),

    updateFarm: builder.mutation<FarmResponse, UpdateFarmRequest>({
      query: (body) => ({
        url: "/farms/me",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Farm", "Me"],
    }),
  }),
});

export const {
  useCreateFarmMutation,
  useGetMyFarmQuery,
  useUpdateFarmMutation,
} = farmApi;