import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../../theme/colors";
import type { NotificationResponse } from "../../features/notifications/notificationTypes";
import {
  formatRelativeTime,
  getNotificationBgColor,
  getNotificationIconColor,
  NOTIFICATION_TYPE_ICONS,
} from "../../features/notifications/notificationDisplay";

type Props = {
  notifications: NotificationResponse[];
  onOpenAll: () => void;
  onOpenItem: (notificationId: string) => void;
};

export function UnreadNotificationsCard({
  notifications,
  onOpenAll,
  onOpenItem,
}: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.title}>NOTIFICĂRI RECENTE</Text>
        <Pressable onPress={onOpenAll}>
          <Text style={styles.openAll}>Vezi toate</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        {notifications.slice(0, 3).map((item, index) => (
          <React.Fragment key={item.id}>
            <Pressable
              style={({ pressed }) => [
                styles.row,
                pressed && styles.rowPressed,
              ]}
              onPress={() => onOpenItem(item.id)}
            >
              <View
                style={[
                  styles.iconWrap,
                  { backgroundColor: getNotificationBgColor(item.type) },
                ]}
              >
                <MaterialCommunityIcons
                  name={NOTIFICATION_TYPE_ICONS[item.type] as any}
                  size={17}
                  color={getNotificationIconColor(item.type)}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.itemMessage} numberOfLines={1}>
                  {item.message}
                </Text>
                <Text style={styles.itemTime}>
                  {formatRelativeTime(item.createdAt)}
                </Text>
              </View>

              <MaterialCommunityIcons
                name="chevron-right"
                size={18}
                color={colors.inkPale}
              />
            </Pressable>
            {index < Math.min(notifications.length, 3) - 1 && (
              <View style={styles.divider} />
            )}
          </React.Fragment>
        ))}

        {notifications.length === 0 && (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>Nu ai notificări necitite.</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: colors.inkPale,
    letterSpacing: 0.6,
  },
  openAll: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },

  card: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  rowPressed: {
    backgroundColor: colors.border,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  itemTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
  itemMessage: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
  itemTime: {
    marginTop: 2,
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkPale,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 56,
  },
  emptyWrap: {
    paddingVertical: 14,
    alignItems: "center",
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
});
