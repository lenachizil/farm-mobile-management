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
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import type { SubdivisionType } from "../../features/subdivisions/subdivisionTypes";

const TYPE_LABEL: Record<SubdivisionType, string> = {
  FIELD: "Câmp",
  BARN: "Grajd",
  WAREHOUSE: "Depozit",
  GREENHOUSE: "Seră",
  OTHER: "Altul",
};

const TYPE_ICON: Record<SubdivisionType, string> = {
  FIELD: "sprout",
  BARN: "barn",
  WAREHOUSE: "warehouse",
  GREENHOUSE: "greenhouse",
  OTHER: "dots-horizontal",
};

type Filter = "all" | "active" | "inactive";

function SubdivisionCard({
  item,
  onPress,
}: {
  item: {
    id: string;
    name: string;
    type: SubdivisionType;
    isActive: boolean;
  };
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View
        style={[styles.typeIcon, !item.isActive && styles.typeIconInactive]}
      >
        <MaterialCommunityIcons
          name={(TYPE_ICON[item.type] ?? "dots-horizontal") as any}
          size={18}
          color={item.isActive ? colors.sage : colors.inkPale}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={[styles.cardName, !item.isActive && styles.textInactive]}
        >
          {item.name}
        </Text>
        <Text style={styles.cardType}>{TYPE_LABEL[item.type]}</Text>
      </View>
      {item.isActive ? (
        <MaterialCommunityIcons
          name="chevron-right"
          size={18}
          color={colors.inkPale}
        />
      ) : (
        <View style={styles.inactiveBadge}>
          <Text style={styles.inactiveBadgeText}>Inactiv</Text>
        </View>
      )}
    </Pressable>
  );
}

export function SubdivisionsListScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const {
    data: subdivisions = [],
    isLoading,
    refetch,
  } = useGetMySubdivisionsQuery(undefined, {
    refetchOnReconnect: true,
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const { data: farm } = useGetMyFarmQuery();

  const filtered = useMemo(() => {
    let list = subdivisions;

    if (filter === "active") list = list.filter((s) => s.isActive);
    else if (filter === "inactive") list = list.filter((s) => !s.isActive);

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          TYPE_LABEL[s.type].toLowerCase().includes(q),
      );
    }

    return [...list.filter((s) => s.isActive), ...list.filter((s) => !s.isActive)];
  }, [subdivisions, filter, query]);

  const activeCount = subdivisions.filter((s) => s.isActive).length;

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă subdiviziunile...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Subdiviziuni</Text>
        <Text style={styles.subtitle}>
          {activeCount} sectoare active · {farm?.name ?? "Ferma ta"}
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
          placeholder="Caută sector..."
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
              {f === "all" ? "Toate" : f === "active" ? "Active" : "Inactive"}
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
              <SubdivisionCard
                item={item}
                onPress={() =>
                  navigation.navigate("SubdivisionDetail", {
                    subdivisionId: item.id,
                  })
                }
              />
              {index < filtered.length - 1 && <View style={styles.divider} />}
            </React.Fragment>
          ))}

          {filtered.length === 0 && (
            <Text style={styles.emptyText}>Nici o subdiviziune găsită.</Text>
          )}
        </View>
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate("CreateSubdivision")}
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
    marginBottom: 12,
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
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 100,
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
    marginLeft: 66,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  cardPressed: { backgroundColor: colors.border },
  typeIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  typeIconInactive: { backgroundColor: "#EFEFEF" },
  cardName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  textInactive: { color: colors.inkPale },
  cardType: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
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
