import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import {
  useGetAnimalByIdQuery,
  useGetAnimalLogsQuery,
} from "../../features/animals/animalApi";
import { useGetAnimalProductionsQuery } from "../../features/animals/animalApi";
import {
  ANIMAL_SEX_LABELS,
  ANIMAL_SPECIES_ICONS,
  ANIMAL_SPECIES_LABELS,
  formatAnimalAge,
} from "../../features/animals/animalDisplay";
import {
  ANIMAL_LOG_FILTER_OPTIONS,
  ANIMAL_LOG_TYPE_ICONS,
  formatAnimalLogDate,
} from "../../features/animals/animalLogDisplay";
import {
  ANIMAL_PRODUCTION_TYPE_ICONS,
  ANIMAL_PRODUCTION_TYPE_LABELS,
  formatAnimalProductionDate,
} from "../../features/animals/animalProductionDisplay";
import type { AnimalLogType, AnimalProductionType } from "../../features/animals/animalTypes";

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoTile}>
      <Text style={styles.infoTileLabel}>{label}</Text>
      <Text style={styles.infoTileValue}>{value}</Text>
    </View>
  );
}

function LogRow({
  item,
  onPress,
}: {
  item: {
    id: string;
    type: AnimalLogType;
    title: string;
    description: string | null;
    eventDate: string;
    numericValue: number | null;
    unit: string | null;
    createdBy: {
      firstName: string;
      lastName: string;
    };
  };
  onPress: () => void;
}) {
  const secondaryParts = [formatAnimalLogDate(item.eventDate)];

  if (item.numericValue !== null && item.unit) {
    secondaryParts.push(`${item.numericValue} ${item.unit}`);
  }

  secondaryParts.push(`${item.createdBy.firstName} ${item.createdBy.lastName}`);

  return (
    <Pressable
      style={({ pressed }) => [styles.logRow, pressed && styles.logRowPressed]}
      onPress={onPress}
    >
      <View style={styles.logIconWrap}>
        <MaterialCommunityIcons
          name={ANIMAL_LOG_TYPE_ICONS[item.type]}
          size={16}
          color={colors.sageDark}
        />
      </View>

      <View style={styles.logContent}>
        <Text style={styles.logTitle}>{item.title}</Text>
        <Text style={styles.logSubtitle}>{secondaryParts.join(" · ")}</Text>
        {item.description ? (
          <Text style={styles.logDescription}>{item.description}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

function ProductionRow({
  item,
  onPress,
}: {
  item: {
    id: string;
    metricType: AnimalProductionType;
    quantity: number;
    unit: string;
    eventDate: string;
    notes: string | null;
    createdBy: {
      firstName: string;
      lastName: string;
    };
  };
  onPress: () => void;
}) {
  const secondaryParts = [
    formatAnimalProductionDate(item.eventDate),
    `${item.quantity} ${item.unit}`,
    `${item.createdBy.firstName} ${item.createdBy.lastName}`,
  ];

  return (
    <Pressable
      style={({ pressed }) => [styles.logRow, pressed && styles.logRowPressed]}
      onPress={onPress}
    >
      <View style={styles.logIconWrap}>
        <MaterialCommunityIcons
          name={ANIMAL_PRODUCTION_TYPE_ICONS[item.metricType]}
          size={16}
          color={colors.sageDark}
        />
      </View>

      <View style={styles.logContent}>
        <Text style={styles.logTitle}>
          {ANIMAL_PRODUCTION_TYPE_LABELS[item.metricType]}
        </Text>
        <Text style={styles.logSubtitle}>{secondaryParts.join(" · ")}</Text>
        {item.notes ? <Text style={styles.logDescription}>{item.notes}</Text> : null}
      </View>
    </Pressable>
  );
}

export function AnimalDetailsScreen({ navigation, route }: any) {
  const { animalId } = route.params;
  const [filterType, setFilterType] = useState<AnimalLogType | undefined>();
  const [visibleLogCount, setVisibleLogCount] = useState(5);
  const [visibleProductionCount, setVisibleProductionCount] = useState(5);
  const insets = useSafeAreaInsets();

  const { data: animal, isLoading, isError } = useGetAnimalByIdQuery(animalId);

  const { data: logs = [], isLoading: logsLoading } = useGetAnimalLogsQuery(
    {
      animalId,
      params: filterType ? { type: filterType } : undefined,
    },
    { skip: !animal, refetchOnMountOrArgChange: true },
  );

  const { data: productions = [], isLoading: productionsLoading } =
    useGetAnimalProductionsQuery(
      {
        animalId,
      },
      { skip: !animal, refetchOnMountOrArgChange: true },
    );

  const visibleLogs = logs.slice(0, visibleLogCount);
  const visibleProductions = productions.slice(0, visibleProductionCount);

  const infoTiles = useMemo(() => {
    if (!animal) {
      return [];
    }

    return [
      { label: "Specie", value: ANIMAL_SPECIES_LABELS[animal.species] },
      { label: "Sex", value: ANIMAL_SEX_LABELS[animal.sex] },
      { label: "Vârstă", value: formatAnimalAge(animal.birthDate) },
      { label: "Sector", value: animal.subdivision.name },
    ];
  }, [animal]);

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Se încarcă animalul...</Text>
        </View>
      </Screen>
    );
  }

  if (isError || !animal) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>
            Animalul nu a putut fi încărcat.
          </Text>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const displayName = animal.name || animal.code;
  const photoUrl = animal.photoUrl ?? undefined;
  const hasPhoto = !!photoUrl;

  return (
    <Screen edges={["left", "right"]}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.hero,
            {
              paddingTop: insets.top + 20,
              minHeight: 252 + insets.top,
            },
          ]}
        >
          <Pressable
            style={({ pressed }) => [
              styles.qrButton,
              { top: insets.top + 16 },
              pressed && styles.qrButtonPressed,
            ]}
            onPress={() =>
              navigation.navigate("AnimalQrScreen", { animalId: animal.id })
            }
          >
            <MaterialCommunityIcons
              name="qrcode"
              size={24}
              color={colors.sageDark}
            />
          </Pressable>

          {hasPhoto ? (
            <View style={styles.heroPhotoWrap}>
              <Image
                source={{ uri: photoUrl }}
                style={styles.heroPhoto}
                resizeMode="cover"
              />
            </View>
          ) : (
            <View style={styles.heroIconShell}>
              <View style={styles.heroIconCard}>
                <MaterialCommunityIcons
                  name={ANIMAL_SPECIES_ICONS[animal.species]}
                  size={42}
                  color={colors.sage}
                />
              </View>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.titleBlock}>
            <Text style={styles.animalName}>{displayName}</Text>

            <View style={styles.metaRow}>
              <View style={styles.codeBadge}>
                <Text style={styles.codeBadgeText}>#{animal.code}</Text>
              </View>

              {!!animal.breed && (
                <Text style={styles.breedText}>{animal.breed}</Text>
              )}
            </View>

            <View style={styles.birthInlineRow}>
              <MaterialCommunityIcons
                name="calendar-month-outline"
                size={15}
                color={colors.inkPale}
              />
              <Text style={styles.birthInlineText}>
                Născut la {formatAnimalLogDate(animal.birthDate)}
              </Text>
            </View>
          </View>

          <View style={styles.grid}>
            {infoTiles.map((tile) => (
              <InfoTile
                key={tile.label}
                label={tile.label}
                value={tile.value}
              />
            ))}
          </View>

          {animal.notes ? (
            <View style={styles.notesCard}>
              <Text style={styles.notesLabel}>Descriere</Text>
              <Text style={styles.notesValue}>{animal.notes}</Text>
            </View>
          ) : null}

          <View style={styles.logsSection}>
            <View style={styles.logsSectionHeader}>
              <Text style={styles.logsHeading}>ISTORIC</Text>

              <Pressable
                style={({ pressed }) => [
                  styles.addButton,
                  pressed && styles.addButtonPressed,
                ]}
                onPress={() =>
                  navigation.navigate("CreateAnimalLog", {
                    animalId: animal.id,
                  })
                }
              >
                <MaterialCommunityIcons
                  name="plus"
                  size={15}
                  color={colors.sageDark}
                />
                <Text style={styles.addButtonText}>Adaugă</Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScroll}
            >
              {ANIMAL_LOG_FILTER_OPTIONS.map((item) => {
                const isActive =
                  item.value === filterType || (!item.value && !filterType);

                return (
                  <Pressable
                    key={item.label}
                    style={[
                      styles.filterBtn,
                      isActive && styles.filterBtnActive,
                    ]}
                    onPress={() => setFilterType(item.value)}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        isActive && styles.filterTextActive,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.logsPanel}>
              {logsLoading ? (
                <Text style={styles.emptyText}>Se încarcă...</Text>
              ) : null}

              {!logsLoading && logs.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nu există înregistrări pentru filtrul selectat.
                </Text>
              ) : null}

              {!logsLoading &&
                visibleLogs.map((log, index) => (
                  <View key={log.id}>
                    <LogRow
                      item={log}
                      onPress={() =>
                        navigation.navigate("AnimalLogDetails", {
                          logId: log.id,
                        })
                      }
                    />
                    {index < visibleLogs.length - 1 ? (
                      <View style={styles.logDivider} />
                    ) : null}
                  </View>
                ))}

              {!logsLoading && logs.length > visibleLogCount ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.loadMoreBtn,
                    pressed && styles.loadMoreBtnPressed,
                  ]}
                  onPress={() => setVisibleLogCount((count) => count + 5)}
                >
                  <Text style={styles.loadMoreText}>Vezi mai mult</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <View style={styles.logsSection}>
            <View style={styles.logsSectionHeader}>
              <Text style={styles.logsHeading}>PRODUCȚIE</Text>

              <Pressable
                style={({ pressed }) => [
                  styles.addButton,
                  pressed && styles.addButtonPressed,
                ]}
                onPress={() =>
                  navigation.navigate("CreateAnimalProduction", {
                    animalId: animal.id,
                  })
                }
              >
                <MaterialCommunityIcons
                  name="plus"
                  size={15}
                  color={colors.sageDark}
                />
                <Text style={styles.addButtonText}>Adaugă</Text>
              </Pressable>
            </View>

            <View style={styles.logsPanel}>
              {productionsLoading ? (
                <Text style={styles.emptyText}>Se încarcă...</Text>
              ) : null}

              {!productionsLoading && productions.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nu există producții înregistrate.
                </Text>
              ) : null}

              {!productionsLoading &&
                visibleProductions.map((production, index) => (
                  <View key={production.id}>
                    <ProductionRow
                      item={production}
                      onPress={() =>
                        navigation.navigate("AnimalProductionDetails", {
                          productionId: production.id,
                        })
                      }
                    />
                    {index < visibleProductions.length - 1 ? (
                      <View style={styles.logDivider} />
                    ) : null}
                  </View>
                ))}

              {!productionsLoading && productions.length > visibleProductionCount ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.loadMoreBtn,
                    pressed && styles.loadMoreBtnPressed,
                  ]}
                  onPress={() =>
                    setVisibleProductionCount((count) => count + 5)
                  }
                >
                  <Text style={styles.loadMoreText}>Vezi mai mult</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.editBtn,
              pressed && styles.editBtnPressed,
            ]}
            onPress={() =>
              navigation.navigate("EditAnimal", { animalId: animal.id })
            }
          >
            <MaterialCommunityIcons
              name="pencil-outline"
              size={18}
              color={colors.sageDark}
            />
            <Text style={styles.editBtnText}>Editează animalul</Text>
          </Pressable>

          <View style={styles.bottomLine}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.bottomLink}>Înapoi</Text>
            </Pressable>
          </View>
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
    gap: 12,
  },
  loadingText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: "center",
  },

  hero: {
    backgroundColor: "#DDEBDD",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    paddingBottom: 18,
  },
  qrButton: {
    position: "absolute",
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 20,
    elevation: 8,
  },
  qrButtonPressed: {
    backgroundColor: colors.border,
  },
  heroPhotoWrap: {
    width: "90%",
    height: 188,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    shadowColor: colors.sageDark,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 4,
  },
  heroPhoto: {
    width: "100%",
    height: "100%",
  },
  heroIconShell: {
    width: 136,
    height: 136,
    borderRadius: 40,
    backgroundColor: "rgba(253, 251, 248, 0.26)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroIconCard: {
    width: 106,
    height: 106,
    borderRadius: 32,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.sageDark,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
    overflow: "hidden",
  },

  content: {
    marginTop: 0,
    backgroundColor: colors.cream,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 40,
  },

  titleBlock: {
    paddingHorizontal: 4,
    marginBottom: 16,
  },
  animalName: {
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: colors.ink,
    lineHeight: 34,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
    flexWrap: "wrap",
  },
  codeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.border,
  },
  codeBadgeText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },
  breedText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.inkSoft,
  },
  birthInlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  birthInlineText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkPale,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  infoTile: {
    width: "48%",
    minHeight: 74,
    borderRadius: 14,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: "center",
  },
  infoTileLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: colors.inkPale,
  },
  infoTileValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
    marginTop: 6,
  },

  notesCard: {
    marginTop: 12,
    borderRadius: 16,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  notesLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: colors.inkPale,
  },
  notesValue: {
    marginTop: 8,
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
  },

  logsSection: {
    marginTop: 26,
  },
  logsSectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  logsHeading: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    letterSpacing: 1.4,
    color: colors.inkPale,
  },

  addButton: {
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
  },
  addButtonPressed: {
    backgroundColor: colors.border,
  },
  addButtonText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },

  filterScroll: {
    gap: 8,
    paddingTop: 14,
    paddingBottom: 12,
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

  logsPanel: {
    backgroundColor: colors.cream,
  },
  logRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    paddingVertical: 12,
  },
  logRowPressed: {
    opacity: 0.72,
  },
  logDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 42,
  },
  logIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  logContent: {
    flex: 1,
  },
  logTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 16,
    color: colors.ink,
  },
  logSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 3,
  },
  logDescription: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
    marginTop: 4,
  },

  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    paddingVertical: 12,
  },
  loadMoreBtn: {
    marginTop: 8,
    alignSelf: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.warmWhite,
  },
  loadMoreBtnPressed: {
    backgroundColor: colors.border,
  },
  loadMoreText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },

  editBtn: {
    marginTop: 24,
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

  bottomLine: {
    marginTop: 18,
    alignItems: "center",
  },
  bottomLink: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.sageDark,
  },
});