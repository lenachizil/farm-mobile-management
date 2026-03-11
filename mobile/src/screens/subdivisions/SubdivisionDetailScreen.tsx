import React from "react";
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
import { useGetMySubdivisionByIdQuery } from "../../features/subdivisions/subdivisionApi";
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export function SubdivisionDetailScreen({ navigation, route }: any) {
  const { subdivisionId } = route.params;

  const {
    data: sub,
    isLoading,
    isError,
  } = useGetMySubdivisionByIdQuery(subdivisionId);

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Se încarcă sectorul...</Text>
        </View>
      </Screen>
    );
  }

  if (isError || !sub) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Sectorul nu a putut fi încărcat.</Text>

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
        <View style={styles.subHeader}>
          <View style={styles.subIconWrap}>
            <MaterialCommunityIcons
              name={(TYPE_ICON[sub.type] ?? "dots-horizontal") as any}
              size={26}
              color={colors.sage}
            />
          </View>

          <View style={styles.subHeaderInfo}>
            <Text style={styles.subName}>{sub.name}</Text>

            <View style={styles.subMeta}>
              <Text style={styles.subType}>{TYPE_LABEL[sub.type]}</Text>

              {!sub.isActive && (
                <View style={styles.inactiveBadge}>
                  <Text style={styles.inactiveBadgeText}>Inactiv</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <InfoRow label="Tip sector" value={TYPE_LABEL[sub.type]} />
          <View style={styles.divider} />
          <InfoRow label="Status" value={sub.isActive ? "Activ" : "Inactiv"} />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.editBtn,
            pressed && styles.editBtnPressed,
          ]}
          onPress={() =>
            navigation.navigate("EditSubdivision", {
              subdivisionId: sub.id,
            })
          }
        >
          <MaterialCommunityIcons
            name="pencil-outline"
            size={18}
            color={colors.sageDark}
          />
          <Text style={styles.editBtnText}>Editează sectorul</Text>
        </Pressable>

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

  subHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.border,
    borderRadius: 16,
    padding: 16,
  },
  subIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  subHeaderInfo: {
    flex: 1,
    gap: 4,
  },
  subName: {
    fontFamily: "Fraunces_300Light",
    fontSize: 20,
    color: colors.ink,
    lineHeight: 24,
  },
  subMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  subType: {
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