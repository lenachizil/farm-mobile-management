import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { useGetMeQuery } from "../../features/auth/authApi";
import { useGetNotificationsQuery } from "../../features/notifications/notificationApi";
import { useGetTasksQuery } from "../../features/tasks/taskApi";
import {
  formatTaskDate,
  getTaskStatusBgColor,
  getTaskStatusIconColor,
  TASK_STATUS_ICONS,
  TASK_STATUS_LABELS,
} from "../../features/tasks/taskDisplay";

function QuickAccessCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.quickCard,
        pressed && styles.quickCardPressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.quickCardIconWrap}>
        <MaterialCommunityIcons
          name={icon as any}
          size={20}
          color={colors.sage}
        />
      </View>

      <View style={styles.quickCardContent}>
        <Text style={styles.quickCardTitle}>{title}</Text>
        <Text style={styles.quickCardSubtitle}>{subtitle}</Text>
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color={colors.inkPale}
        style={styles.quickCardChevron}
      />
    </Pressable>
  );
}

export function HomeEmployeeScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { data: me } = useGetMeQuery();
  const { data: unreadNotifications = [] } = useGetNotificationsQuery({
    unreadOnly: true,
  });
  const { data: tasks = [] } = useGetTasksQuery({ isActive: true });

  const firstName = me?.firstName ?? "";
  const lastName = me?.lastName ?? "";
  const subdivisionName = me?.subdivision?.name ?? "";
  const previewTasks = tasks
    .filter((item) => item.status === "NEW" || item.status === "IN_PROGRESS")
    .slice(0, 3);

  return (
    <Screen edges={["left", "right", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.header,
            { paddingTop: insets.top + 28 },
          ]}
        >
          <View style={styles.headerTopRow}>
            <View>
              <Text style={styles.greeting}>Salut,</Text>
              <Text style={styles.name}>
                {firstName} {lastName}
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.notificationIconBtn,
                pressed && styles.notificationIconBtnPressed,
              ]}
              onPress={() =>
                navigation.navigate("Profil", { screen: "NotificationsList" })
              }
            >
              <MaterialCommunityIcons
                name="bell-outline"
                size={20}
                color={colors.sageDark}
              />
              {unreadNotifications.length > 0 ? (
                <View style={styles.notificationDot} />
              ) : null}
            </Pressable>
          </View>

          <View style={styles.badgeRow}>
            <View style={styles.badgeGreen}>
              <MaterialCommunityIcons
                name="account-outline"
                size={11}
                color={colors.warmWhite}
              />
              <Text style={styles.badgeGreenText}>Angajat</Text>
            </View>
            {subdivisionName ? (
              <View style={styles.badgeOutline}>
                <MaterialCommunityIcons
                  name="layers-outline"
                  size={11}
                  color={colors.inkSoft}
                />
                <Text style={styles.badgeOutlineText}>{subdivisionName}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <Text style={styles.sectionLabel}>ACCES RAPID</Text>

        <View style={styles.quickList}>
          <QuickAccessCard
            icon="clipboard-check-outline"
            title="Sarcini"
            subtitle="Vezi toate sarcinile tale"
            onPress={() => navigation.navigate("Sarcini", { screen: "TasksList" })}
          />
          <QuickAccessCard
            icon="cow"
            title="Animale"
            subtitle="Efectivul subdiviziunii"
            onPress={() => navigation.navigate("Animale")}
          />
          <QuickAccessCard
            icon="beaker-outline"
            title="Resurse consumabile"
            subtitle="Stocuri de lucru"
            onPress={() =>
              navigation.navigate("Resurse", { screen: "ResourcesList" })
            }
          />
          <QuickAccessCard
            icon="sprout"
            title="Culturi"
            subtitle="Loturi și recoltări"
            onPress={() => navigation.navigate("Resurse", { screen: "CropsList" })}
          />
        </View>

        <Text style={styles.sectionLabel}>SARCINI CURENTE</Text>

        <View style={styles.taskList}>
          {previewTasks.length === 0 ? (
            <View style={styles.emptyTasksCard}>
              <Text style={styles.emptyTasksText}>Nu ai sarcini active acum.</Text>
            </View>
          ) : (
            previewTasks.map((item) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [styles.taskCard, pressed && styles.taskCardPressed]}
                onPress={() =>
                  navigation.navigate("Sarcini", {
                    screen: "TaskDetails",
                    params: { taskId: item.id },
                  })
                }
              >
                <View
                  style={[
                    styles.taskStatusIcon,
                    { backgroundColor: getTaskStatusBgColor(item.status) },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={TASK_STATUS_ICONS[item.status] as any}
                    size={18}
                    color={getTaskStatusIconColor(item.status)}
                  />
                </View>

                <View style={styles.taskCardContent}>
                  <View style={styles.taskTitleRow}>
                    <Text style={styles.taskTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={styles.taskStatusBadge}>
                      <Text style={styles.taskStatusBadgeText}>
                        {TASK_STATUS_LABELS[item.status]}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.taskMeta}>
                    {item.dueDate ? `Termen ${formatTaskDate(item.dueDate)}` : "Fără termen"}
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={18}
                  color={colors.inkPale}
                />
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 40,
    gap: 12,
  },

  header: {
    backgroundColor: "#DDEBDD",
    paddingBottom: 24,
    paddingHorizontal: 20,
    gap: 4,
    marginBottom: 4,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  greeting: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.inkSoft,
  },
  name: {
    fontFamily: "Fraunces_300Light",
    fontSize: 30,
    color: colors.ink,
    lineHeight: 36,
    marginBottom: 2,
  },
  notificationIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  notificationIconBtnPressed: {
    backgroundColor: "#F4F9F4",
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.danger,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  badgeGreen: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.sage,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeGreenText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.warmWhite,
  },
  badgeOutline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(253,251,248,0.94)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(253,251,248,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeOutlineText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkSoft,
  },

  sectionLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: colors.inkPale,
    letterSpacing: 0.6,
    marginTop: 4,
    paddingHorizontal: 20,
  },

  quickList: {
    gap: 10,
    paddingHorizontal: 20,
  },
  quickCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  quickCardPressed: { backgroundColor: colors.border },
  quickCardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  quickCardTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  quickCardContent: {
    flex: 1,
  },
  quickCardSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
  quickCardChevron: {
    marginLeft: 8,
  },

  taskList: {
    gap: 8,
    paddingHorizontal: 20,
  },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  taskCardPressed: {
    backgroundColor: colors.border,
  },
  taskCardContent: {
    flex: 1,
    minWidth: 0,
  },
  taskStatusIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  taskTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  taskTitle: {
    flex: 1,
    minWidth: 0,
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
  taskStatusBadge: {
    borderRadius: 999,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  taskStatusBadgeText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 10,
    color: colors.sageDark,
  },
  taskMeta: {
    marginTop: 3,
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
  },
  emptyTasksCard: {
    backgroundColor: colors.warmWhite,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  emptyTasksText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
});
