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
import { useFocusEffect } from "@react-navigation/native";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import { StockProgressBar } from "../../components/ui/StockProgressBar";
import { useGetResourcesQuery } from "../../features/resources/resourceApi";
import {
  formatStock,
  getStockLevel,
  getStockProgressPercent,
  RESOURCE_CATEGORY_ICONS,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_FILTER_OPTIONS,
} from "../../features/resources/resourceDisplay";
import type {
  QueryResourcesParams,
  ResourceResponse,
} from "../../features/resources/resourceTypes";

type ResourceFilter = QueryResourcesParams["category"] | "all";

function ResourceCard({
  item,
  onPress,
}: {
  item: ResourceResponse;
  onPress: () => void;
}) {
  const level = getStockLevel(item);
  const progress = getStockProgressPercent(item);

  const statusText =
    item.currentStock <= item.minimumStock
      ? `${formatStock(item.currentStock)} ${item.unit} rămase`
      : `${formatStock(item.currentStock)} ${item.unit} disponibile`;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View style={styles.cardTop}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name={RESOURCE_CATEGORY_ICONS[item.category] as any}
            size={20}
            color={colors.sageDark}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.cardMeta} numberOfLines={1}>
            {RESOURCE_CATEGORY_LABELS[item.category]}
            {item.subdivision?.name ? ` · ${item.subdivision.name}` : ""}
          </Text>
        </View>

        <View style={styles.stockWrap}>
          <Text style={styles.stockValue}>
            {formatStock(item.currentStock)}
          </Text>
          <Text style={styles.stockUnit}>{item.unit}</Text>
        </View>
      </View>

      <View style={styles.progressWrap}>
        <StockProgressBar progressPercent={progress} level={level} />
      </View>

      <View style={styles.cardBottom}>
        <Text
          style={[
            styles.currentText,
            level === "danger" && { color: colors.danger },
            level === "warning" && { color: colors.strengthMedium },
          ]}
        >
          {statusText}
        </Text>
        <Text style={styles.minimumText}>
          min. {formatStock(item.minimumStock)} {item.unit}
        </Text>
      </View>
    </Pressable>
  );
}

export function ResourcesListScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ResourceFilter>("all");

  const { data: resources = [], isLoading, refetch } = useGetResourcesQuery({
    isActive: true,
  });

  useFocusEffect(
    React.useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const filtered = useMemo(() => {
    let list = resources;

    if (filter !== "all") {
      list = list.filter((item) => item.category === filter);
    }

    const q = query.trim().toLowerCase();

    if (q) {
      list = list.filter((item) => {
        const category = RESOURCE_CATEGORY_LABELS[item.category].toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          category.includes(q) ||
          item.subdivision?.name?.toLowerCase().includes(q)
        );
      });
    }

    return [...list].sort((a, b) => {
      const dateA = new Date(a.updatedAt).getTime();
      const dateB = new Date(b.updatedAt).getTime();
      return dateB - dateA;
    });
  }, [resources, filter, query]);

  const lowStockCount = useMemo(
    () =>
      resources.filter((item) => item.currentStock <= item.minimumStock).length,
    [resources],
  );

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă resursele...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Resurse</Text>
          <Text style={styles.subtitle}>
            {resources.length} articole · {lowStockCount} sub prag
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
            placeholder="Caută resurse..."
            placeholderTextColor={colors.inkPale}
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterScroll}
      >
        {RESOURCE_FILTER_OPTIONS.map((option) => {
          const isActive = filter === option.value;
          return (
            <Pressable
              key={option.value}
              style={[styles.filterBtn, isActive && styles.filterBtnActive]}
              onPress={() => setFilter(option.value)}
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
          <ResourceCard
            key={item.id}
            item={item}
            onPress={() =>
              navigation.navigate("ResourceDetails", { resourceId: item.id })
            }
          />
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Nicio resursă găsită.</Text>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate("CreateResource")}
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

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    color: colors.ink,
  },

  filterBar: {
    maxHeight: 44,
  },
  filterScroll: {
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  filterBtn: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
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
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  card: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  cardPressed: {
    backgroundColor: colors.border,
  },
  cardTop: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: colors.ink,
    lineHeight: 20,
  },
  cardMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
  stockWrap: {
    alignItems: "flex-end",
  },
  stockValue: {
    fontFamily: "Fraunces_300Light",
    fontSize: 24,
    color: colors.ink,
    lineHeight: 26,
  },
  stockUnit: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: -1,
  },
  progressWrap: {
    marginTop: -2,
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  currentText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.sage,
  },
  minimumText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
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
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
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
