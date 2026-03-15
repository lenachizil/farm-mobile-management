import { baseApi } from "../../api/baseApi";
import type {
  MarkAllReadResponse,
  NotificationResponse,
  NotificationsQueryParams,
} from "./notificationTypes";

export const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<
      NotificationResponse[],
      NotificationsQueryParams | void
    >({
      query: (params) => ({
        url: "/notifications",
        method: "GET",
        params: params ? { ...params } : undefined,
      }),
      providesTags: ["Notification"],
    }),

    getNotificationById: builder.query<NotificationResponse, string>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: "GET",
      }),
      providesTags: ["Notification"],
    }),

    markNotificationAsRead: builder.mutation<NotificationResponse, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),

    markAllNotificationsAsRead: builder.mutation<MarkAllReadResponse, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "PATCH",
      }),
      invalidatesTags: ["Notification"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetNotificationByIdQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
} = notificationApi;
