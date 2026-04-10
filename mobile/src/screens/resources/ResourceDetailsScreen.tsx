import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import { useGetMeQuery } from "../../features/auth/authApi";
import {
  useGetResourceByIdQuery,
  useGetResourceMovementsQuery,
} from "../../features/resources/resourceApi";
import {
  formatStock,
  getStockLevel,
  getStockProgressPercent,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_MOVEMENT_ICON_COLORS,
  RESOURCE_MOVEMENT_ICONS,
  RESOURCE_MOVEMENT_LABELS,
} from "../../features/resources/resourceDisplay";
import { StockProgressBar } from "../../components/ui/StockProgressBar";

function formatDateTime(value: string) {
  const date = new Date(value);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export function ResourceDetailsScreen({ navigation, route }: any) {
  const { resourceId } = route.params;
  const { data: me } = useGetMeQuery();
  const [visibleMovementCount, setVisibleMovementCount] = useState(5);

  const { data: resource, isLoading } = useGetResourceByIdQuery(resourceId);
  const { data: movements = [] } = useGetResourceMovementsQuery({ resourceId });
  const visibleMovements = movements.slice(0, visibleMovementCount);

  if (isLoading || !resource) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.emptyText}>Se încarcă resursa...</Text>
        </View>
      </Screen>
    );
  }

  const level = getStockLevel(resource);
  const progress = getStockProgressPercent(resource);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <Text style={styles.title}>{resource.name}</Text>
          <Text style={styles.subtitle}>
            {RESOURCE_CATEGORY_LABELS[resource.category]}
            {resource.subdivision?.name
              ? ` · ${resource.subdivision.name}`
              : ""}
          </Text>

          <View style={styles.stockRow}>
            <Text style={styles.stockValue}>
              {formatStock(resource.currentStock)}
            </Text>
            <Text style={styles.stockUnit}>{resource.unit}</Text>
          </View>

          <StockProgressBar progressPercent={progress} level={level} />

          <View style={styles.stockMetaRow}>
            <Text
              style={[
                styles.stockMetaCurrent,
                level === "danger" && { color: colors.danger },
                level === "warning" && { color: colors.strengthMedium },
              ]}
            >
              curent: {formatStock(resource.currentStock)} {resource.unit}
            </Text>
            <Text style={styles.stockMetaMin}>
              minim: {formatStock(resource.minimumStock)} {resource.unit}
            </Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              pressed && styles.actionBtnPressed,
            ]}
            onPress={() =>
              navigation.navigate("CreateResourceMovement", {
                resourceId: resource.id,
              })
            }
          >
            <MaterialCommunityIcons
              name="swap-horizontal"
              size={18}
              color={colors.sageDark}
            />
            <Text style={styles.actionBtnText}>Mișcare stoc</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              pressed && styles.actionBtnPressed,
            ]}
            onPress={() =>
              navigation.navigate("EditResource", { resourceId: resource.id })
            }
          >
            <MaterialCommunityIcons
              name="pencil-outline"
              size={18}
              color={colors.sageDark}
            />
            <Text style={styles.actionBtnText}>Editează</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <DetailRow
            label="Categorie"
            value={RESOURCE_CATEGORY_LABELS[resource.category]}
          />
          <View style={styles.divider} />
          <DetailRow label="Unitate" value={resource.unit} />
          <View style={styles.divider} />
          <DetailRow
            label="Subdiviziune"
            value={resource.subdivision?.name ?? "Nespecificat"}
          />
          <View style={styles.divider} />
          <DetailRow
            label="Actualizat"
            value={formatDateTime(resource.updatedAt)}
          />
          <View style={styles.divider} />
          <DetailRow label="Note" value={resource.notes || "-"} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>MIȘCĂRI RECENTE</Text>
        </View>

        <View style={styles.card}>
          {visibleMovements.map((movement, index) => (
            <React.Fragment key={movement.id}>
              <View style={styles.movementRow}>
                <View style={styles.movementIconWrap}>
                  <MaterialCommunityIcons
                    name={RESOURCE_MOVEMENT_ICONS[movement.type] as any}
                    size={16}
                    color={RESOURCE_MOVEMENT_ICON_COLORS[movement.type]}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.movementType}>
                    {RESOURCE_MOVEMENT_LABELS[movement.type]}
                  </Text>
                  <Text style={styles.movementMeta}>
                    {formatDateTime(movement.createdAt)}
                  </Text>
                </View>

                <Text style={styles.movementQty}>
                  {movement.type === "OUT"
                    ? "-"
                    : movement.type === "IN"
                      ? "+"
                      : "="}
                  {formatStock(movement.quantity)} {resource.unit}
                </Text>
              </View>
              {index < visibleMovements.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}

          {movements.length === 0 && (
            <View style={{ padding: 14 }}>
              <Text style={styles.emptyText}>
                Nu există mișcări înregistrate.
              </Text>
            </View>
          )}

          {movements.length > visibleMovementCount ? (
            <View style={styles.loadMoreWrap}>
              <Pressable
                style={({ pressed }) => [
                  styles.loadMoreBtn,
                  pressed && styles.loadMoreBtnPressed,
                ]}
                onPress={() => setVisibleMovementCount((count) => count + 5)}
              >
                <Text style={styles.loadMoreText}>Vezi mai mult</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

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
  },
  emptyText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 12,
  },

  headerCard: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 8,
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
    marginTop: -2,
  },
  stockRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  stockValue: {
    fontFamily: "Fraunces_300Light",
    fontSize: 30,
    color: colors.ink,
    lineHeight: 32,
  },
  stockUnit: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.inkSoft,
    marginBottom: 5,
  },
  stockMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stockMetaCurrent: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sage,
  },
  stockMetaMin: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkPale,
  },

  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  actionBtnPressed: {
    backgroundColor: colors.border,
  },
  actionBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.sageDark,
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

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  detailLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  detailValue: {
    flex: 1,
    textAlign: "right",
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.ink,
  },

  sectionHeader: {
    paddingHorizontal: 2,
    marginTop: 2,
  },
  sectionTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    letterSpacing: 1.2,
    color: colors.inkPale,
  },

  movementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  movementIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  movementType: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
  movementMeta: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
  movementQty: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.ink,
  },

  archiveBtn: {
    marginTop: 2,
    marginHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F2C8C7",
    backgroundColor: "#FFF2F2",
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  archiveBtnPressed: {
    backgroundColor: "#FFE8E8",
  },
  archiveBtnDisabled: {
    opacity: 0.65,
  },
  archiveText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.danger,
  },
  loadMoreWrap: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    alignItems: "center",
  },
  loadMoreBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  loadMoreBtnPressed: {
    backgroundColor: colors.border,
  },
  loadMoreText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },
  bottomLine: {
    marginTop: 8,
    alignItems: "center",
  },
  bottomLink: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.sageDark,
  },
});
