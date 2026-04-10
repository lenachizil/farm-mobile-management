import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithAuth } from "./baseQueryWithAuth";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: baseQueryWithAuth,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  tagTypes: [
    "Me",
    "Farm",
    "Subdivision",
    "Employee",
    "Animal",
    "Resource",
    "Crops",
    "CropLogs",
    "HarvestEntries",
    "AnimalProduction",
    "Notification",
    "Task",
  ],
  endpoints: () => ({}),
});