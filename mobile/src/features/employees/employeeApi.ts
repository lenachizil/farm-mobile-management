import { baseApi } from "../../api/baseApi";
import type {
  EmployeeResponse,
  CreateEmployeeRequest,
  UpdateEmployeeRequest,
} from "./employeeTypes";

export const employeeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createEmployee: builder.mutation<EmployeeResponse, CreateEmployeeRequest>({
      query: (body) => ({
        url: "/users/employees",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Employee"],
    }),

    getEmployees: builder.query<EmployeeResponse[], void>({
      query: () => ({
        url: "/users/employees",
        method: "GET",
      }),
      providesTags: ["Employee"],
    }),

    getEmployeeById: builder.query<EmployeeResponse, string>({
      query: (id) => ({
        url: `/users/employees/${id}`,
        method: "GET",
      }),
      providesTags: ["Employee"],
    }),

    updateEmployee: builder.mutation<EmployeeResponse, UpdateEmployeeRequest>({
      query: ({ id, ...body }) => ({
        url: `/users/employees/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Employee"],
    }),
  }),
});

export const {
  useCreateEmployeeMutation,
  useGetEmployeesQuery,
  useGetEmployeeByIdQuery,
  useUpdateEmployeeMutation,
} = employeeApi;