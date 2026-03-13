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
import { useGetMyAnimalsQuery } from "../../features/animals/animalApi";
import {
  ANIMAL_FILTER_OPTIONS,
  ANIMAL_SEX_LABELS,
  ANIMAL_SPECIES_LABELS,
  formatAnimalAge,
} from "../../features/animals/animalDisplay";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import type { AnimalSpecies } from "../../features/animals/animalTypes";

type Filter = "all" | AnimalSpecies;

function AnimalCard({
  item,
  onPress,
}: {
  item: {
    id: string;
    code: string;
    name: string | null;
    species: AnimalSpecies;
    sex: "MALE" | "FEMALE";
    birthDate: string;
    subdivision: {
      name: string;
    };
  };
  onPress: () => void;
}) {
  const displayName = item.name || item.code;
  const age = formatAnimalAge(item.birthDate, { includeRemainingMonths: true });

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
    >
      <View style={styles.animalIcon}>
        <MaterialCommunityIcons name="cow" size={20} color={colors.sage} />
      </View>

      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardName} numberOfLines={1} ellipsizeMode="tail">
            {displayName}
          </Text>
          <Text style={styles.cardCode} numberOfLines={1}>
            #{item.code}
          </Text>
        </View>

        <Text style={styles.cardMeta} numberOfLines={2} ellipsizeMode="tail">
          {ANIMAL_SPECIES_LABELS[item.species]} · {ANIMAL_SEX_LABELS[item.sex]}{" "}
          · {age} · {item.subdivision.name}
        </Text>
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color={colors.inkPale}
      />
    </Pressable>
  );
}

export function AnimalsListScreen({ navigation }: any) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const {
    data: animals = [],
    isLoading,
    refetch,
  } = useGetMyAnimalsQuery(undefined, {
    refetchOnReconnect: true,
  });

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const { data: farm } = useGetMyFarmQuery();

  const filtered = useMemo(() => {
    let list = animals;

    if (filter !== "all") {
      list = list.filter((a) => a.species === filter);
    }

    const q = query.trim().toLowerCase();

    if (q) {
      list = list.filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.name?.toLowerCase().includes(q) ||
          ANIMAL_SPECIES_LABELS[a.species].toLowerCase().includes(q) ||
          a.subdivision.name.toLowerCase().includes(q) ||
          a.breed.toLowerCase().includes(q),
      );
    }

    return [...list].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA;
    });
  }, [animals, filter, query]);

  const activeAnimals = animals.filter((a) => a.status === "ACTIVE");

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă animalele...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Animale</Text>
            <Text style={styles.subtitle}>
              {activeAnimals.length} înregistrate · {farm?.name ?? "Ferma ta"}
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.qrIconBtn,
              pressed && styles.qrIconBtnPressed,
            ]}
            onPress={() => navigation.navigate("ScanAnimalQr")}
          >
            <MaterialCommunityIcons
              name="qrcode-scan"
              size={20}
              color={colors.sageDark}
            />
          </Pressable>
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
          placeholder="Caută după nume sau ID..."
          placeholderTextColor={colors.inkPale}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery("")} hitSlop={8}>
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
        {ANIMAL_FILTER_OPTIONS.map((option) => {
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
          <AnimalCard
            key={item.id}
            item={item}
            onPress={() =>
              navigation.navigate("AnimalDetails", { animalId: item.id })
            }
          />
        ))}

        {filtered.length === 0 && (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Niciun animal găsit.</Text>
          </View>
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => navigation.navigate("CreateAnimal")}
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
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  headerTextWrap: {
    flex: 1,
  },
  qrIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  qrIconBtnPressed: {
    opacity: 0.78,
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
  filterBar: {
    flexGrow: 0,
  },
  filterScroll: {
    paddingHorizontal: 20,
    marginBottom: 12,
    alignItems: "center",
    gap: 8,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    alignSelf: "flex-start",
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
    gap: 8,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    backgroundColor: colors.border,
  },
  animalIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
    minWidth: 0,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardName: {
    flex: 1,
    minWidth: 0,
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  cardCode: {
    maxWidth: 96,
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkPale,
  },
  cardMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
  },
  emptyCard: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: "center",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.sageDark,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
