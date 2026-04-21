import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";
import { useAppSelector } from "../../store/hooks";
import {
  useCancelTaskMutation,
  useGetTaskByIdQuery,
  useUpdateTaskStatusMutation,
} from "../../features/tasks/taskApi";
import { useOfflineSync } from "../../features/sync/OfflineSyncProvider";
import {
  formatTaskDate,
  getTaskStatusBgColor,
  getTaskStatusIconColor,
  TASK_STATUS_ICONS,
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

export function TaskDetailsScreen({ navigation, route }: any) {
  const { taskId } = route.params;
  const user = useAppSelector((state) => state.auth.user);
  const isOwner = user?.role === "OWNER";
  const { isOnline } = useOfflineSync();

  const { data: task, isLoading } = useGetTaskByIdQuery(taskId);
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateTaskStatusMutation();
  const [cancelTask, { isLoading: isCancelling }] = useCancelTaskMutation();

  if (isLoading || !task) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă sarcina...</Text>
        </View>
      </Screen>
    );
  }

  const assignee = `${task.assignedTo.firstName} ${task.assignedTo.lastName}`;
  const creator = `${task.createdBy.firstName} ${task.createdBy.lastName}`;
  const canEdit = isOwner && task.status !== "COMPLETED" && task.status !== "CANCELLED";
  const canEmployeeAct = !isOwner && task.status !== "COMPLETED" && task.status !== "CANCELLED";
  const taskStateLabel =
    task.status === "COMPLETED" || task.status === "CANCELLED" ? "Închisă" : "Activă";

  const onUpdateStatus = async (status: "IN_PROGRESS" | "COMPLETED") => {
    if (!isOnline) {
      Alert.alert(
        "Offline",
        "Statusul sarcinii poate fi actualizat doar cand exista conexiune la internet.",
      );
      return;
    }

    try {
      await updateStatus({ id: task.id, data: { status } }).unwrap();
      Alert.alert("Succes", "Statusul sarcinii a fost actualizat.");
    } catch (error: any) {
      Alert.alert(
        "Eroare",
        error?.data?.message || "Nu am putut actualiza statusul sarcinii.",
      );
    }
  };

  const onCancel = () => {
    Alert.alert(
      "Anulezi sarcina?",
      "Sarcina va fi marcată ca anulată pentru toți utilizatorii.",
      [
        { text: "Renunță", style: "cancel" },
        {
          text: "Anulează",
          style: "destructive",
          onPress: async () => {
            if (!isOnline) {
              Alert.alert(
                "Offline",
                "Anularea sarcinii este disponibila doar online.",
              );
              return;
            }

            try {
              await cancelTask({ id: task.id, data: {} }).unwrap();
              Alert.alert("Succes", "Sarcina a fost anulată.");
            } catch (error: any) {
              Alert.alert(
                "Eroare",
                error?.data?.message || "Nu am putut anula sarcina.",
              );
            }
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: getTaskStatusBgColor(task.status) },
              ]}
            >
              <MaterialCommunityIcons
                name={TASK_STATUS_ICONS[task.status] as any}
                size={24}
                color={getTaskStatusIconColor(task.status)}
              />
            </View>

            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{TASK_STATUS_LABELS[task.status]}</Text>
            </View>
          </View>

          <Text style={styles.title}>{task.title}</Text>
          {task.description ? <Text style={styles.subtitle}>{task.description}</Text> : null}
        </View>

        <View style={styles.card}>
          <InfoRow label="Responsabil" value={assignee} />
          <View style={styles.divider} />
          <InfoRow label="Creată de" value={creator} />
          <View style={styles.divider} />
          <InfoRow label="Termen" value={formatTaskDate(task.dueDate)} />
          <View style={styles.divider} />
          <InfoRow label="Creată" value={formatDateTime(task.createdAt)} />
          <View style={styles.divider} />
          <InfoRow label="Modificată" value={formatDateTime(task.updatedAt)} />
          <View style={styles.divider} />
          <InfoRow label="Stare" value={taskStateLabel} />
        </View>

        {task.cancelReason ? (
          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>Motiv anulare</Text>
            <Text style={styles.noteText}>{task.cancelReason}</Text>
          </View>
        ) : null}

        {canEmployeeAct ? (
          <View style={styles.actionsBox}>
            {!isOnline ? (
              <Text style={styles.offlineHint}>
                Esti offline. Poti vizualiza sarcina, dar actualizarea statusului este dezactivata.
              </Text>
            ) : null}

            {task.status === "NEW" ? (
              <AppButton
                title={isUpdatingStatus ? "Se actualizează..." : "Începe sarcina"}
                onPress={() => onUpdateStatus("IN_PROGRESS")}
                disabled={!isOnline || isUpdatingStatus || isCancelling}
              />
            ) : null}

            {task.status === "IN_PROGRESS" ? (
              <AppButton
                title={isUpdatingStatus ? "Se actualizează..." : "Marchează finalizată"}
                onPress={() => onUpdateStatus("COMPLETED")}
                disabled={!isOnline || isUpdatingStatus || isCancelling}
              />
            ) : null}
          </View>
        ) : null}

        {canEdit ? (
          <View style={styles.actionsBox}>
            <Pressable
              style={({ pressed }) => [styles.editBtn, pressed && styles.editBtnPressed]}
              onPress={() => navigation.navigate("TaskForm", { mode: "edit", taskId: task.id })}
            >
              <MaterialCommunityIcons
                name="pencil-outline"
                size={18}
                color={colors.sageDark}
              />
              <Text style={styles.editBtnText}>Editează sarcina</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.secondaryBtnPressed]}
              onPress={onCancel}
              disabled={!isOnline || isUpdatingStatus || isCancelling}
            >
              <Text style={styles.secondaryBtnText}>Anulează sarcina</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable style={styles.backRow} onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>Înapoi</Text>
        </Pressable>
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
    paddingBottom: 36,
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
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadge: {
    borderRadius: 999,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusBadgeText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: colors.sageDark,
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
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.ink,
    textAlign: "right",
  },

  noteBox: {
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 16,
    padding: 14,
    gap: 6,
  },
  noteLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: "#B45309",
  },
  noteText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    lineHeight: 20,
  },
  offlineHint: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkSoft,
    textAlign: "center",
    marginBottom: 4,
  },

  actionsBox: {
    gap: 10,
  },
  editBtn: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
  },
  editBtnPressed: {
    backgroundColor: colors.border,
  },
  editBtnText: {
    fontFamily: "DMSans_500Medium",
    color: colors.sageDark,
    fontSize: 15,
  },
  secondaryBtn: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnPressed: {
    backgroundColor: colors.border,
  },
  secondaryBtnText: {
    fontFamily: "DMSans_600SemiBold",
    color: colors.danger,
    fontSize: 16,
  },

  backRow: {
    marginTop: 4,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  backLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});
