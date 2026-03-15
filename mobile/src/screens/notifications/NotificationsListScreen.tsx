import React from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsAsReadMutation,
} from "../../features/notifications/notificationApi";
import {
  formatRelativeTime,
  getNotificationBgColor,
  getNotificationIconColor,
  groupNotificationsByDay,
  NOTIFICATION_TYPE_ICONS,
} from "../../features/notifications/notificationDisplay";

export function NotificationsListScreen({ navigation }: any) {
  const { data: notifications = [], isLoading } = useGetNotificationsQuery();
  const [markAllAsRead, { isLoading: isMarkingAll }] =
    useMarkAllNotificationsAsReadMutation();

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  const onMarkAll = async () => {
    if (!unreadCount) return;

    try {
      await markAllAsRead().unwrap();
    } catch (error: any) {
      Alert.alert(
        "Eroare",
        error?.data?.message || "Nu am putut marca notificările.",
      );
    }
  };

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă notificările...</Text>
        </View>
      </Screen>
    );
  }

  const groups = groupNotificationsByDay(notifications);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Notificări</Text>
          <Text style={styles.subtitle}>{unreadCount} necitite</Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.markBtn,
            pressed && styles.markBtnPressed,
            (isMarkingAll || unreadCount === 0) && styles.markBtnDisabled,
          ]}
          onPress={onMarkAll}
          disabled={isMarkingAll || unreadCount === 0}
        >
          <Text style={styles.markBtnText}>Marchează toate</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {groups.map((group) => (
          <View key={group.label} style={styles.groupWrap}>
            <Text style={styles.groupLabel}>{group.label}</Text>

            <View style={styles.groupCard}>
              {group.items.map((item, index) => (
                <React.Fragment key={item.id}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.row,
                      pressed && styles.rowPressed,
                    ]}
                    onPress={() =>
                      navigation.navigate("NotificationDetails", {
                        notificationId: item.id,
                      })
                    }
                  >
                    <View
                      style={[
                        styles.iconWrap,
                        { backgroundColor: getNotificationBgColor(item.type) },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={NOTIFICATION_TYPE_ICONS[item.type] as any}
                        size={20}
                        color={getNotificationIconColor(item.type)}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <View style={styles.rowTitleLine}>
                        {!item.isRead && <View style={styles.unreadDot} />}
                        <Text style={styles.rowTitle}>{item.title}</Text>
                      </View>

                      <Text style={styles.rowMessage} numberOfLines={2}>
                        {item.message}
                      </Text>

                      <Text style={styles.rowTime}>
                        {formatRelativeTime(item.createdAt)}
                      </Text>
                    </View>

                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={18}
                      color={colors.inkPale}
                    />
                  </Pressable>
                  {index < group.items.length - 1 && (
                    <View style={styles.divider} />
                  )}
                </React.Fragment>
              ))}
            </View>
          </View>
        ))}

        {notifications.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Nu ai notificări deocamdată.</Text>
          </View>
        )}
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

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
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
  },

  markBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  markBtnPressed: {
    backgroundColor: colors.border,
  },
  markBtnDisabled: {
    opacity: 0.6,
  },
  markBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 14,
  },
  groupWrap: {
    gap: 8,
  },
  groupLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: colors.inkPale,
    letterSpacing: 0.7,
  },
  groupCard: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },

  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  rowPressed: {
    backgroundColor: colors.border,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 62,
  },

  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  rowTitleLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: colors.sage,
    marginTop: 1,
  },
  rowTitle: {
    flex: 1,
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: colors.ink,
  },
  rowMessage: {
    marginTop: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 18,
  },
  rowTime: {
    marginTop: 4,
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkPale,
  },

  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    padding: 16,
    alignItems: "center",
  },
});
