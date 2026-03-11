import React, { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { useGetEmployeesQuery } from "../../features/employees/employeeApi";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import type { EmployeeResponse } from "../../features/employees/employeeTypes";

type Filter = "all" | "active" | "inactive";

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function EmployeeCard({
  item,
  onPress,
}: {
  item: EmployeeResponse;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View style={[styles.avatar, !item.isActive && styles.avatarInactive]}>
        <Text
          style={[
            styles.avatarText,
            !item.isActive && styles.avatarTextInactive,
          ]}
        >
          {getInitials(item.firstName, item.lastName)}
        </Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.cardName}>
          {item.firstName} {item.lastName}
        </Text>
        <Text style={styles.cardSub}>
          {item.subdivision?.name ?? "Fără sector"}
        </Text>
      </View>

      {item.isActive ? (
        <View style={styles.activeRow}>
          <View style={styles.activeDot} />
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={colors.inkPale}
          />
        </View>
      ) : (
        <View style={styles.inactiveBadge}>
          <Text style={styles.inactiveBadgeText}>Inactiv</Text>
        </View>
      )}
    </Pressable>
  );
}

export function EmployeesListScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const {
    data: employees = [],
    isLoading,
    refetch,
  } = useGetEmployeesQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  const { data: farm } = useGetMyFarmQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const filtered = useMemo(() => {
    let list = employees;

    if (filter === "active") list = list.filter((e) => e.isActive);
    if (filter === "inactive") list = list.filter((e) => !e.isActive);

    const q = query.trim().toLowerCase();
    if (!q) return list;

    return list.filter(
      (e) =>
        `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.subdivision?.name.toLowerCase().includes(q)
    );
  }, [employees, filter, query]);

  const activeCount = employees.filter((e) => e.isActive).length;

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă angajații...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Angajați</Text>
        <Text style={styles.subtitle}>
          {activeCount} activi · {farm?.name ?? "Ferma ta"}
        </Text>
      </View>

      <View style={styles.searchWrap}>
        <MaterialCommunityIcons
          name="magnify"
          size={18}
          color={colors.inkPale}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Caută angajat..."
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

      <View style={styles.filterRow}>
        {(["all", "active", "inactive"] as Filter[]).map((f) => (
          <Pressable
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f === "all" ? "Toți" : f === "active" ? "Activi" : "Inactivi"}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.listCard}>
          {filtered.map((item, index) => (
            <React.Fragment key={item.id}>
              <EmployeeCard
                item={item}
                onPress={() =>
                  navigation.navigate("EmployeeDetail", {
                    employeeId: item.id,
                  })
                }
              />
              {index < filtered.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}

          {filtered.length === 0 && (
            <Text style={styles.emptyText}>Niciun angajat găsit.</Text>
          )}
        </View>
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate("CreateEmployee")}
      >
        <MaterialCommunityIcons
          name="plus"
          size={24}
          color={colors.warmWhite}
        />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
    lineHeight: 32,
  },
  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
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

  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterBtnActive: {
    backgroundColor: colors.sageDark,
    borderColor: colors.sageDark,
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
    paddingBottom: 100,
  },

  listCard: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 72,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  cardPressed: { backgroundColor: colors.border },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInactive: { backgroundColor: "#EFEFEF" },
  avatarText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.sageDark,
  },
  avatarTextInactive: { color: colors.inkPale },

  cardName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  cardSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },

  activeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.sage,
  },

  inactiveBadge: {
    backgroundColor: "#EFEFEF",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  inactiveBadgeText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 11,
    color: colors.inkPale,
  },

  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkPale,
    textAlign: "center",
    padding: 24,
  },

  fab: {
    position: "absolute",
    bottom: 28,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.sageDark,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});