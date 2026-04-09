import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import { useAppSelector } from "../../store/hooks";
import { useGetTasksQuery } from "../../features/tasks/taskApi";
import {
  formatTaskDate,
  getTaskStatusBgColor,
  getTaskStatusIconColor,
  TASK_STATUS_FILTERS,
  TASK_STATUS_ICONS,
  TASK_STATUS_LABELS,
} from "../../features/tasks/taskDisplay";
import type { TaskResponse, TaskStatus } from "../../features/tasks/taskTypes";

type TaskFilter = "all" | TaskStatus;

const TASK_STATUS_PRIORITY: Record<TaskStatus, number> = {
  NEW: 0,
  IN_PROGRESS: 1,
  COMPLETED: 2,
  CANCELLED: 3,
};

function getTaskSortKey(task: TaskResponse) {
  return {
    statusPriority: TASK_STATUS_PRIORITY[task.status],
    dueDate: task.dueDate ? new Date(task.dueDate).getTime() : Number.MAX_SAFE_INTEGER,
  };
}

function getTaskSubtitle(task: TaskResponse, isOwner: boolean) {
  const assignee = `${task.assignedTo.firstName} ${task.assignedTo.lastName}`;
  const creator = `${task.createdBy.firstName} ${task.createdBy.lastName}`;

  if (isOwner) {
    return `Atribuită lui ${assignee}`;
  }

  return `Creată de ${creator}`;
}

function TaskCard({
  item,
  onPress,
  isOwner,
}: {
  item: TaskResponse;
  onPress: () => void;
  isOwner: boolean;
}) {
  const isClosed = item.status === "COMPLETED" || item.status === "CANCELLED";

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        isClosed && styles.cardClosed,
        pressed && styles.cardPressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.cardTop}>
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: getTaskStatusBgColor(item.status) },
          ]}
        >
          <MaterialCommunityIcons
            name={TASK_STATUS_ICONS[item.status] as any}
            size={20}
            color={getTaskStatusIconColor(item.status)}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.cardMeta} numberOfLines={1}>
            {getTaskSubtitle(item, isOwner)}
          </Text>
        </View>

        <View style={styles.badge}>
          <Text style={styles.badgeText}>{TASK_STATUS_LABELS[item.status]}</Text>
        </View>
      </View>

      {item.description ? (
        <Text style={styles.cardDescription} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}

      <View style={styles.cardBottom}>
        <View style={styles.metaRow}>
          <MaterialCommunityIcons
            name="calendar-outline"
            size={16}
            color={colors.inkPale}
          />
          <Text style={styles.metaText}>{formatTaskDate(item.dueDate)}</Text>
        </View>

        <View style={styles.metaRow}>
          <MaterialCommunityIcons
            name="account-outline"
            size={16}
            color={colors.inkPale}
          />
          <Text style={styles.metaText} numberOfLines={1}>
            {isOwner
              ? `${item.assignedTo.firstName} ${item.assignedTo.lastName}`
              : `${item.assignedTo.firstName} ${item.assignedTo.lastName}`}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export function TasksListScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("all");

  const user = useAppSelector((state) => state.auth.user);
  const isOwner = user?.role === "OWNER";

  const { data: tasks = [], isLoading } = useGetTasksQuery();

  const filtered = useMemo(() => {
    let list = tasks;

    if (filter !== "all") {
      list = list.filter((item) => item.status === filter);
    }

    const q = query.trim().toLowerCase();

    if (q) {
      list = list.filter((item) => {
        const assignee = `${item.assignedTo.firstName} ${item.assignedTo.lastName}`.toLowerCase();
        const creator = `${item.createdBy.firstName} ${item.createdBy.lastName}`.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          (item.description ?? "").toLowerCase().includes(q) ||
          assignee.includes(q) ||
          creator.includes(q)
        );
      });
    }

    return [...list].sort((a, b) => {
      const sortA = getTaskSortKey(a);
      const sortB = getTaskSortKey(b);

      if (sortA.statusPriority !== sortB.statusPriority) {
        return sortA.statusPriority - sortB.statusPriority;
      }

      return sortA.dueDate - sortB.dueDate;
    });
  }, [tasks, filter, query]);

  const activeCount = tasks.filter((item) => item.status === "NEW" || item.status === "IN_PROGRESS").length;

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă sarcinile...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Sarcini</Text>
          <Text style={styles.subtitle}>
            {tasks.length} total · {activeCount} active
          </Text>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <MaterialCommunityIcons
          name="magnify"
          size={18}
          color={colors.inkPale}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Caută sarcină..."
          placeholderTextColor={colors.inkPale}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")}> 
            <MaterialCommunityIcons
              name="close"
              size={16}
              color={colors.inkPale}
            />
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterScroll}
      >
        {TASK_STATUS_FILTERS.map((option) => {
          const isActive = filter === option.id;
          return (
            <Pressable
              key={option.id}
              style={[styles.filterBtn, isActive && styles.filterBtnActive]}
              onPress={() => setFilter(option.id)}
            >
              <Text
                style={[styles.filterText, isActive && styles.filterTextActive]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((item) => (
          <TaskCard
            key={item.id}
            item={item}
            isOwner={isOwner}
            onPress={() => navigation.navigate("TaskDetails", { taskId: item.id })}
          />
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Nu am găsit nicio sarcină.</Text>
          </View>
        )}
      </ScrollView>

      {isOwner && (
        <Pressable style={styles.fab} onPress={() => navigation.navigate("TaskForm", { mode: "create" })}>
          <MaterialCommunityIcons name="plus" size={24} color={colors.warmWhite} />
        </Pressable>
      )}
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
    marginTop: 2,
  },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: colors.warmWhite,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.ink,
    padding: 0,
  },

  filterScroll: {
    paddingHorizontal: 20,
    gap: 8,
    paddingBottom: 12,
    alignItems: "center",
  },
  filterBar: {
    flexGrow: 0,
  },
  filterBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 14,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  filterBtnActive: {
    backgroundColor: colors.sage,
    borderColor: colors.sage,
  },
  filterText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  filterTextActive: {
    color: colors.warmWhite,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 48,
    gap: 12,
  },

  card: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 10,
  },
  cardClosed: {
    backgroundColor: "#FAF9F6",
    opacity: 0.82,
  },
  cardPressed: {
    backgroundColor: colors.border,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 16,
    color: colors.ink,
  },
  cardMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
    marginTop: 2,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: colors.cream,
  },
  badgeText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: colors.sageDark,
  },
  cardDescription: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 19,
  },
  cardBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  metaText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkSoft,
    flex: 1,
  },

  emptyCard: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    alignItems: "center",
  },

  fab: {
    position: "absolute",
    right: 20,
    bottom: 22,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.sage,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#1f2e22",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 12,
    elevation: 6,
  },
});
