import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";

import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import { useGetMeQuery } from "../../features/auth/authApi";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export function FarmOverviewScreen({ navigation }: any) {
  const { data: farm, isLoading } = useGetMyFarmQuery();
  const { data: me } = useGetMeQuery();

  if (isLoading || !farm) {
    return (
      <Screen>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>Se încarcă ferma...</Text>
        </View>
      </Screen>
    );
  }

  const ownerName = `${me?.firstName ?? ""} ${me?.lastName ?? ""}`.trim();

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.farmHeader}>
          <View style={styles.farmIconWrap}>
            <MaterialCommunityIcons name="leaf" size={24} color={colors.sage} />
          </View>
          <View style={styles.farmHeaderInfo}>
            <Text style={styles.farmName}>{farm.name}</Text>
            <View style={styles.farmAddressRow}>
              <MaterialCommunityIcons
                name="map-marker-outline"
                size={13}
                color={colors.inkSoft}
              />
              <Text style={styles.farmAddress}>{farm.address}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Detalii fermă</Text>
        </View>

        <View style={styles.card}>
          <InfoRow label="Nume" value={farm.name} />
          <View style={styles.divider} />

          <InfoRow label="Adresă" value={farm.address} />

          {farm.areaHa !== null && (
            <>
              <View style={styles.divider} />
              <InfoRow label="Suprafață" value={`${farm.areaHa} ha`} />
            </>
          )}

          {farm.description && (
            <>
              <View style={styles.divider} />
              <InfoRow label="Descriere" value={farm.description} />
            </>
          )}

          {ownerName && (
            <>
              <View style={styles.divider} />
              <InfoRow label="Proprietar" value={ownerName} />
            </>
          )}
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.editFarmBtn,
            pressed && styles.editFarmBtnPressed,
          ]}
          onPress={() => navigation.navigate("EditFarm")}
        >
          <MaterialCommunityIcons
            name="pencil-outline"
            size={18}
            color={colors.sageDark}
          />
          <Text style={styles.editFarmBtnText}>Editează ferma</Text>
        </Pressable>

        <View style={styles.card}>
          <Pressable
            style={({ pressed }) => [
              styles.linkRow,
              pressed && styles.linkRowPressed,
            ]}
            onPress={() => navigation.navigate("Subdivisions")}
          >
            <Text style={styles.linkRowText}>Gestionare subdiviziuni</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color={colors.inkPale}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.linkRow,
              pressed && styles.linkRowPressed,
            ]}
            onPress={() => navigation.navigate("Employees")}
          >
            <Text style={styles.linkRowText}>Gestionare angajați</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color={colors.inkPale}
            />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.linkRow,
              pressed && styles.linkRowPressed,
            ]}
            onPress={() => navigation.navigate("Reports")}
          >
            <Text style={styles.linkRowText}>Rapoarte și analiză</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={18}
              color={colors.inkPale}
            />
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 12,
  },

  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.inkSoft,
  },

  farmHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.border,
    borderRadius: 16,
    padding: 14,
  },
  farmIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  farmHeaderInfo: { flex: 1, gap: 3 },
  farmName: {
    fontFamily: "Fraunces_300Light",
    fontSize: 20,
    color: colors.ink,
    lineHeight: 24,
  },
  farmAddressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  farmAddress: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: colors.ink,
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

  editFarmBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
  },
  editFarmBtnPressed: {
    backgroundColor: colors.border,
  },
  editFarmBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.sageDark,
  },

  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  linkRowPressed: {
    backgroundColor: colors.border,
  },
  linkRowText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
});
