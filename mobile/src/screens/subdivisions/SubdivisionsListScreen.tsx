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
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        !item.isActive && styles.cardInactive,
      ]}
      onPress={onPress}
    >
      <View style={styles.cardMain}>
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
        {!item.isActive ? (
          <View style={styles.inactiveBadge}>
            <Text style={styles.inactiveBadgeText}>Inactiv</Text>
          </View>
        ) : (
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={colors.inkPale}
          />
        )}
      </View>
    </Pressable>
  );
}

export function SubdivisionsListScreen({ navigation }: any) {
  const [query, setQuery] = useState("");

  const {
    data: subdivisions = [],
    isLoading,
    refetch,
  } = useGetMySubdivisionsQuery(undefined, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const { data: farm } = useGetMyFarmQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subdivisions;

    return subdivisions.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        TYPE_LABEL[s.type].toLowerCase().includes(q),
    );
  }, [query, subdivisions]);

  const active = filtered.filter((s) => s.isActive);
  const inactive = filtered.filter((s) => !s.isActive);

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
          {active.length} sectoare active · {farm?.name ?? "Ferma ta"}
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

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {active.map((item) => (
          <SubdivisionCard
            key={item.id}
            item={item}
            onPress={() =>
              navigation.navigate("SubdivisionDetail", {
                subdivisionId: item.id,
              })
            }
          />
        ))}

        {inactive.length > 0 && (
          <>
            <Text style={styles.inactiveLabel}>Inactive</Text>
            {inactive.map((item) => (
              <SubdivisionCard
                key={item.id}
                item={item}
                onPress={() =>
                  navigation.navigate("SubdivisionDetail", {
                    subdivisionId: item.id,
                  })
                }
              />
            ))}
          </>
        )}

        {filtered.length === 0 && (
          <Text style={styles.emptyText}>Nici o subdiviziune găsită.</Text>
        )}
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
    gap: 10,
  },
  card: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  cardPressed: { backgroundColor: colors.border },
  cardInactive: { opacity: 0.65 },
  cardMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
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
  inactiveLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: colors.inkPale,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: 4,
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkPale,
    textAlign: "center",
    marginTop: 40,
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
