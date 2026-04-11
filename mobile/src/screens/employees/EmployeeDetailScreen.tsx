import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { LoadMoreButton } from "../../components/ui/LoadMoreButton";
import { useGetMeQuery } from "../../features/auth/authApi";
import { useGetEmployeeByIdQuery } from "../../features/employees/employeeApi";
import { useGetTasksQuery } from "../../features/tasks/taskApi";
import { formatTaskDate, TASK_STATUS_LABELS } from "../../features/tasks/taskDisplay";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString("ro-RO");
}

export function EmployeeDetailScreen({ navigation, route }: any) {
  const { employeeId } = route.params;
  const { data: me } = useGetMeQuery();
  const [visibleTaskCount, setVisibleTaskCount] = useState(5);

  const {
    data: employee,
    isLoading,
    isError,
  } = useGetEmployeeByIdQuery(employeeId);

  const isOwner = me?.role === "OWNER";
  const { data: tasks = [], isLoading: isTasksLoading } = useGetTasksQuery(
    { assignedToId: employeeId },
    { skip: !isOwner },
  );
  const visibleTasks = tasks.slice(0, visibleTaskCount);

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Se încarcă angajatul...</Text>
        </View>
      </Screen>
    );
  }

  if (isError || !employee) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>
            Angajatul nu a putut fi încărcat.
          </Text>

          <View style={styles.bottomLine}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.bottomLink}>Înapoi</Text>
            </Pressable>
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.employeeHeader}>
          <View
            style={[
              styles.avatarWrap,
              !employee.isActive && styles.avatarWrapInactive,
            ]}
          >
            <Text
              style={[
                styles.avatarText,
                !employee.isActive && styles.avatarTextInactive,
              ]}
            >
              {getInitials(employee.firstName, employee.lastName)}
            </Text>
          </View>

          <View style={styles.employeeHeaderInfo}>
            <Text style={styles.employeeName}>
              {employee.firstName} {employee.lastName}
            </Text>

            <View style={styles.employeeMeta}>
              <Text style={styles.employeeRole}>Angajat</Text>

              {!employee.isActive && (
                <View style={styles.inactiveBadge}>
                  <Text style={styles.inactiveBadgeText}>Inactiv</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <InfoRow label="Email" value={employee.email} />
          <View style={styles.divider} />

          <InfoRow
            label="Telefon"
            value={employee.phoneNumber || "Nespecificat"}
          />
          <View style={styles.divider} />

          <InfoRow
            label="Data nașterii"
            value={formatDate(employee.birthDate)}
          />
          <View style={styles.divider} />

          <InfoRow
            label="Subdiviziune"
            value={employee.subdivision?.name ?? "Fără subdiviziune"}
          />
          <View style={styles.divider} />

          <InfoRow
            label="Status"
            value={employee.isActive ? "Activ" : "Inactiv"}
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.editBtn,
            pressed && styles.editBtnPressed,
          ]}
          onPress={() =>
            navigation.navigate("EditEmployee", {
              employeeId: employee.id,
            })
          }
        >
          <MaterialCommunityIcons
            name="pencil-outline"
            size={18}
            color={colors.sageDark}
          />
          <Text style={styles.editBtnText}>Editează angajatul</Text>
        </Pressable>

        {employee.isActive ? (
          <Pressable
            style={({ pressed }) => [
              styles.addTaskBtn,
              pressed && styles.addTaskBtnPressed,
            ]}
            onPress={() =>
              navigation.navigate("TaskForm", {
                mode: "create",
                assignedToId: employee.id,
              })
            }
          >
            <MaterialCommunityIcons
              name="clipboard-plus-outline"
              size={18}
              color={colors.sageDark}
            />
            <Text style={styles.addTaskBtnText}>Adaugă sarcină pentru angajat</Text>
          </Pressable>
        ) : null}

        {isOwner ? (
          <View style={styles.tasksSection}>
            <Text style={styles.tasksTitle}>Sarcinile lui</Text>

            <View style={styles.card}>
              {isTasksLoading ? (
                <View style={styles.emptyWrap}>
                  <Text style={styles.loadingText}>Se încarcă sarcinile...</Text>
                </View>
              ) : null}

              {!isTasksLoading &&
                visibleTasks.map((task, index) => (
                  <React.Fragment key={task.id}>
                    <Pressable
                      style={({ pressed }) => [
                        styles.taskRow,
                        pressed && styles.taskRowPressed,
                      ]}
                      onPress={() => navigation.navigate("TaskDetails", { taskId: task.id })}
                    >
                      <View style={styles.taskContent}>
                        <Text style={styles.taskTitle}>{task.title}</Text>
                        <Text style={styles.taskMeta}>
                          {TASK_STATUS_LABELS[task.status]} · {formatTaskDate(task.dueDate)}
                        </Text>
                      </View>
                    </Pressable>
                    {index < visibleTasks.length - 1 && <View style={styles.divider} />}
                  </React.Fragment>
                ))}

              {!isTasksLoading && tasks.length > visibleTaskCount ? (
                <View style={styles.loadMoreWrap}>
                  <LoadMoreButton
                    style={styles.loadMoreBtn}
                    onPress={() => setVisibleTaskCount((count) => count + 5)}
                  />
                </View>
              ) : null}

              {!isTasksLoading && tasks.length === 0 ? (
                <View style={styles.emptyWrap}>
                  <Text style={styles.loadingText}>Nu are sarcini atribuite.</Text>
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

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
    paddingHorizontal: 24,
  },
  loadingText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: "center",
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 14,
  },

  employeeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.border,
    borderRadius: 16,
    padding: 16,
  },
  avatarWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarWrapInactive: {
    backgroundColor: "#EFEFEF",
  },
  avatarText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 18,
    color: colors.sageDark,
  },
  avatarTextInactive: {
    color: colors.inkPale,
  },
  employeeHeaderInfo: {
    flex: 1,
    gap: 4,
  },
  employeeName: {
    fontFamily: "Fraunces_300Light",
    fontSize: 20,
    color: colors.ink,
    lineHeight: 24,
  },
  employeeMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  employeeRole: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
  inactiveBadge: {
    backgroundColor: "#EFEFEF",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  inactiveBadgeText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    color: colors.inkPale,
  },

  card: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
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
    gap: 12,
  },
  infoLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },
  infoValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
    textAlign: "right",
    flex: 1,
  },

  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 15,
  },
  editBtnPressed: {
    backgroundColor: colors.border,
  },
  editBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.sageDark,
  },

  addTaskBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 15,
  },
  addTaskBtnPressed: {
    backgroundColor: colors.border,
  },
  addTaskBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.sageDark,
  },

  tasksSection: {
    gap: 8,
  },
  tasksTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    letterSpacing: 1,
    color: colors.inkPale,
    textTransform: "uppercase",
    paddingHorizontal: 2,
  },
  taskRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  taskRowPressed: {
    backgroundColor: colors.cream,
  },
  taskContent: {
    gap: 2,
  },
  taskTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
  taskMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
  },
  emptyWrap: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  loadMoreWrap: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    alignItems: "center",
  },
  loadMoreBtn: {
    paddingHorizontal: 14,
  },

  bottomLine: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 4,
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});