import { RefObject, useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";

import { baseApi } from "../../api/baseApi";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { notificationApi } from "./notificationApi";
import { useGetNotificationsQuery } from "./notificationApi";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

type NotificationsRuntimeProps = {
  navigationRef: RefObject<any>;
};

export function NotificationsRuntime({
  navigationRef,
}: NotificationsRuntimeProps) {
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const hasPermissionRef = useRef(false);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const handledResponseIdRef = useRef<string | null>(null);

  const { data: notifications = [] } = useGetNotificationsQuery(undefined, {
    skip: !isAuthenticated,
    pollingInterval: 15000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    if (isAuthenticated) return;
    hasPermissionRef.current = false;
    initializedRef.current = false;
    seenIdsRef.current.clear();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || hasPermissionRef.current) return;

    const requestPermission = async () => {
      const status = await Notifications.getPermissionsAsync();
      if (status.granted) {
        hasPermissionRef.current = true;
        return;
      }

      const nextStatus = await Notifications.requestPermissionsAsync();
      hasPermissionRef.current = nextStatus.granted;
    };

    requestPermission();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;

    if (!initializedRef.current) {
      for (const item of notifications) {
        seenIdsRef.current.add(item.id);
      }
      initializedRef.current = true;
      return;
    }

    if (!hasPermissionRef.current) return;

    const newlyCreatedUnread = notifications.filter(
      (item) => !item.isRead && !seenIdsRef.current.has(item.id),
    );

    if (!newlyCreatedUnread.length) return;

    let hasNewTaskNotification = false;

    for (const item of newlyCreatedUnread) {
      seenIdsRef.current.add(item.id);
      if (item.targetType === "TASK") {
        hasNewTaskNotification = true;
      }

      Notifications.scheduleNotificationAsync({
        content: {
          title: item.title,
          body: item.message,
          data: {
            notificationId: item.id,
            taskId: item.taskId,
            targetType: item.targetType,
          },
        },
        trigger: null,
      }).catch(() => {
        // Ignore individual display errors to avoid breaking the runtime bridge.
      });
    }

    if (hasNewTaskNotification) {
      dispatch(baseApi.util.invalidateTags(["Task"]));
    }
  }, [dispatch, isAuthenticated, notifications]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const navigateFromNotificationData = (data: Record<string, unknown>) => {
      if (!navigationRef.current?.isReady?.()) return;

      const taskId =
        typeof data.taskId === "string" && data.taskId.length ? data.taskId : null;
      const notificationId =
        typeof data.notificationId === "string" && data.notificationId.length
          ? data.notificationId
          : null;

      if (taskId) {
        if (user?.role === "EMPLOYEE") {
          navigationRef.current.navigate("EmployeeApp", {
            screen: "Sarcini",
            params: {
              screen: "TaskDetails",
              params: { taskId },
            },
          });
        } else {
          navigationRef.current.navigate("OwnerApp", {
            screen: "Fermă",
            params: {
              screen: "TaskDetails",
              params: { taskId },
            },
          });
        }
        return;
      }

      if (notificationId) {
        if (user?.role === "EMPLOYEE") {
          navigationRef.current.navigate("EmployeeApp", {
            screen: "Profil",
            params: {
              screen: "NotificationDetails",
              params: { notificationId },
            },
          });
        } else {
          navigationRef.current.navigate("OwnerApp", {
            screen: "Profil",
            params: {
              screen: "NotificationDetails",
              params: { notificationId },
            },
          });
        }
      }
    };

    const handleResponse = (response: Notifications.NotificationResponse) => {
      const responseId = response.notification.request.identifier;
      if (handledResponseIdRef.current === responseId) return;
      handledResponseIdRef.current = responseId;

      const data = response.notification.request.content.data as Record<
        string,
        unknown
      >;

      const notificationId =
        typeof data.notificationId === "string" && data.notificationId.length
          ? data.notificationId
          : null;

      if (notificationId) {
        dispatch(
          notificationApi.endpoints.markNotificationAsRead.initiate(notificationId),
        );
      }

      navigateFromNotificationData(data);
    };

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) return;
      handleResponse(response);
    });

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        handleResponse(response);
      },
    );

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated, navigationRef, user?.role]);

  return null;
}
