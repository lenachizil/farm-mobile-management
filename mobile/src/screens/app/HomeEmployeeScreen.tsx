import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { AppButton } from "../../components/ui/AppButton";

// --- Mock data ---
const MOCK_USER = {
  firstName: "Petru",
  lastName: "Cazacu",
  role: "EMPLOYEE",
  subdivision: { name: "Sector A" },
};

const MOCK_TASKS = [
  {
    id: "t1",
    title: "Vaccinare bovine – Sector A",
    dueTime: "azi, 10:00",
    status: "new" as const,
    icon: "needle",
    iconColor: "#6B7FD4",
    iconBg: "#ECEFFE",
  },
  {
    id: "t2",
    title: "Control zilnic bovine",
    dueTime: "azi, 07:00",
    status: "done" as const,
    icon: "checkbox-marked-circle-outline",
    iconColor: "#C4873A",
    iconBg: "#FDF3E7",
  },
];

const MOCK_QUICK = {
  animals: 42,
  tasksActive: 5,
};

type TaskStatus = "new" | "done" | "pending";

const STATUS_LABEL: Record<TaskStatus, string> = {
  new: "Nou",
  done: "Gata",
  pending: "În lucru",
};

const STATUS_STYLE: Record<TaskStatus, { bg: string; text: string }> = {
  new: { bg: "#E8F4EC", text: colors.sageDark },
  done: { bg: "#F0F0F0", text: colors.inkSoft },
  pending: { bg: "#FDF3E7", text: "#C4873A" },
};

function TaskCard({
  task,
  onPress,
}: {
  task: (typeof MOCK_TASKS)[0];
  onPress: () => void;
}) {
  const statusStyle = STATUS_STYLE[task.status];
  return (
    <Pressable
      style={({ pressed }) => [
        styles.taskCard,
        pressed && styles.taskCardPressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.taskIcon, { backgroundColor: task.iconBg }]}>
        <MaterialCommunityIcons
          name={task.icon as any}
          size={18}
          color={task.iconColor}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.taskTitle}>{task.title}</Text>
        <Text style={styles.taskTime}>Termen: {task.dueTime}</Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
        <Text style={[styles.statusText, { color: statusStyle.text }]}>
          {STATUS_LABEL[task.status]}
        </Text>
      </View>
    </Pressable>
  );
}

function QuickRow({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.quickRow,
        pressed && styles.quickRowPressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.quickIcon, { backgroundColor: iconBg }]}>
        <MaterialCommunityIcons
          name={icon as any}
          size={18}
          color={iconColor}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.quickTitle}>{title}</Text>
        <Text style={styles.quickSub}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color={colors.inkPale}
      />
    </Pressable>
  );
}

export function HomeEmployeeScreen({ navigation }: any) {
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Salut,</Text>
          <Text style={styles.name}>
            {MOCK_USER.firstName} {MOCK_USER.lastName}
          </Text>
          <View style={styles.badgeRow}>
            <View style={styles.badgeOutline}>
              <MaterialCommunityIcons
                name="account-outline"
                size={11}
                color={colors.inkSoft}
              />
              <Text style={styles.badgeOutlineText}>Angajat</Text>
            </View>
            <View style={styles.badgeOutline}>
              <MaterialCommunityIcons
                name="layers-outline"
                size={11}
                color={colors.inkSoft}
              />
              <Text style={styles.badgeOutlineText}>
                {MOCK_USER.subdivision.name}
              </Text>
            </View>
          </View>
        </View>

        {/* Sarcinile mele azi */}
        <Text style={styles.sectionLabel}>SARCINILE MELE AZI</Text>

        <View style={styles.card}>
          {MOCK_TASKS.map((task, index) => (
            <React.Fragment key={task.id}>
              <TaskCard task={task} onPress={() => {}} />
              {index < MOCK_TASKS.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}
        </View>

        {/* Acces rapid */}
        <Text style={styles.sectionLabel}>ACCES RAPID</Text>

        <View style={styles.card}>
          <QuickRow
            icon="cow"
            iconColor="#5A8F6A"
            iconBg="#E8F4EC"
            title={`Animale – ${MOCK_USER.subdivision.name}`}
            subtitle={`${MOCK_QUICK.animals} bovine`}
            onPress={() => {}}
          />
          <View style={styles.divider} />
          <QuickRow
            icon="checkbox-marked-outline"
            iconColor="#C4873A"
            iconBg="#FDF3E7"
            title="Toate sarcinile mele"
            subtitle={`${MOCK_QUICK.tasksActive} active`}
            onPress={() => {}}
          />
          <AppButton
            title="Profil"
            onPress={() => navigation.navigate("Profile")}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 12,
  },

  header: {
    marginBottom: 4,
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
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
  },
  badgeOutline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.warmWhite,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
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
    marginLeft: 60,
  },

  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  taskCardPressed: { backgroundColor: colors.border },
  taskIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  taskTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
  taskTime: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
  },

  quickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  quickRowPressed: { backgroundColor: colors.border },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  quickTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  quickSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
});
