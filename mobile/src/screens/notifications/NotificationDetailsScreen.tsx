import React, { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import {
  useGetNotificationByIdQuery,
  useMarkNotificationAsReadMutation,
} from "../../features/notifications/notificationApi";
import {
  formatRelativeTime,
  getNotificationBgColor,
  getNotificationIconColor,
  NOTIFICATION_TYPE_ICONS,
  NOTIFICATION_TYPE_LABELS,
} from "../../features/notifications/notificationDisplay";
import {
  formatTaskDate,
  TASK_STATUS_LABELS,
} from "../../features/tasks/taskDisplay";

function formatDateTime(value: string) {
  const date = new Date(value);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export function NotificationDetailsScreen({ navigation, route }: any) {
  const { notificationId } = route.params;

  const { data: notification, isLoading } =
    useGetNotificationByIdQuery(notificationId);
  const [markAsRead] = useMarkNotificationAsReadMutation();

  useEffect(() => {
    if (!notification) return;
    if (notification.isRead) return;

    markAsRead(notification.id).catch((error) => {
      console.log("mark notification read error", error);
    });
  }, [notification, markAsRead]);

  if (isLoading || !notification) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă notificarea...</Text>
        </View>
      </Screen>
    );
  }

  const openRelatedTarget = () => {
    const parentNavigation = navigation.getParent();

    if (notification.targetType === "RESOURCE" && notification.resourceId) {
      parentNavigation?.navigate("Resurse", {
        screen: "ResourceDetails",
        params: { resourceId: notification.resourceId },
      });

      if (!parentNavigation) {
        navigation.goBack();
      }

      return;
    }

    if (notification.targetType === "TASK" && notification.taskId) {
      parentNavigation?.navigate("Sarcini", {
        screen: "TaskDetails",
        params: { taskId: notification.taskId },
      });

      if (!parentNavigation) {
        navigation.goBack();
      }

      return;
    }

    navigation.goBack();
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: getNotificationBgColor(notification.type) },
            ]}
          >
            <MaterialCommunityIcons
              name={NOTIFICATION_TYPE_ICONS[notification.type] as any}
              size={24}
              color={getNotificationIconColor(notification.type)}
            />
          </View>

          <Text style={styles.title}>{notification.title}</Text>
          <Text style={styles.subtitle}>{notification.message}</Text>
        </View>

        <View style={styles.card}>
          <InfoRow
            label="Tip"
            value={NOTIFICATION_TYPE_LABELS[notification.type]}
          />
          <View style={styles.divider} />
          <InfoRow
            label="Creată"
            value={formatDateTime(notification.createdAt)}
          />
          <View style={styles.divider} />
          <InfoRow
            label="Relativ"
            value={formatRelativeTime(notification.createdAt)}
          />
          <View style={styles.divider} />
          <InfoRow
            label="Status"
            value={notification.isRead ? "Citită" : "Necitită"}
          />
        </View>

        {notification.targetType === "TASK" && notification.task ? (
          <View style={styles.taskCard}>
            <Text style={styles.taskCardLabel}>Sarcină asociată</Text>
            <Text style={styles.taskCardTitle}>{notification.task.title}</Text>
            <Text style={styles.taskCardMeta}>
              {TASK_STATUS_LABELS[notification.task.status]}
              {notification.task.dueDate ? ` · Termen ${formatTaskDate(notification.task.dueDate)}` : ""}
            </Text>
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [
            styles.linkBtn,
            pressed && styles.linkBtnPressed,
          ]}
          onPress={openRelatedTarget}
        >
          <MaterialCommunityIcons
            name="open-in-new"
            size={18}
            color={colors.sageDark}
          />
          <Text style={styles.linkBtnText}>Deschide contextul notificării</Text>
        </Pressable>

        <View style={styles.bottomLine}>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 12,
  },

  hero: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: colors.ink,
    lineHeight: 34,
  },
  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    lineHeight: 20,
  },

  card: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    overflow: "hidden",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  infoLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  infoValue: {
    flex: 1,
    textAlign: "right",
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.ink,
  },

  taskCard: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  taskCardLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: colors.inkPale,
    letterSpacing: 0.4,
  },
  taskCardTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 16,
    color: colors.ink,
  },
  taskCardMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },

  linkBtn: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  linkBtnPressed: {
    backgroundColor: colors.border,
  },
  linkBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.sageDark,
  },

  bottomLine: {
    marginTop: 4,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});
