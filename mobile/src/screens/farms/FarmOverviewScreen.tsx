import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";

const MOCK_FARM = {
  id: "farm-1",
  name: "Ferma Codru",
  address: "s. Codru, r. Ialoveni",
  areaHa: 45.5,
  description: "Fermă mixtă cu bovine și ovine",
  owner: { firstName: "Ion", lastName: "Moraru" },
  subdivisions: [
    { id: "s1", name: "Câmp Nord", type: "FIELD", isActive: true },
    { id: "s2", name: "Grajd", type: "BARN", isActive: true },
    { id: "s3", name: "Depozit", type: "WAREHOUSE", isActive: true },
    { id: "s4", name: "Seră", type: "GREENHOUSE", isActive: true },
  ],
  _count: { animals: 124, employees: 6 },
};

const SUBDIVISION_TYPE_LABEL: Record<string, string> = {
  FIELD: "Câmp",
  BARN: "Grajd",
  WAREHOUSE: "Depozit",
  GREENHOUSE: "Seră",
  OTHER: "Altul",
};

const SUBDIVISION_TYPE_ICON: Record<string, string> = {
  FIELD: "sprout",
  BARN: "barn",
  WAREHOUSE: "warehouse",
  GREENHOUSE: "greenhouse",
  OTHER: "dots-horizontal",
};

function StatCard({
  label,
  value,
  onPress,
}: {
  label: string;
  value: string | number;
  onPress?: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.statCard,
        pressed && onPress && styles.statCardPressed,
      ]}
      onPress={onPress}
    >
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </Pressable>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export function FarmOverviewScreen({ navigation }: any) {
  const farm = MOCK_FARM;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Farm header */}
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

        {/* Stats — sectoare și angajați sunt apasabile */}
        <View style={styles.statsRow}>
          <StatCard label="ANIMALE" value={farm._count.animals} />
          <StatCard
            label="SECTOARE"
            value={farm.subdivisions.length}
            onPress={() => navigation.navigate("Subdivisions")}
          />
          <StatCard
            label="ANGAJAȚI"
            value={farm._count.employees}
            onPress={() => navigation.navigate("Employees")}
          />
        </View>

        {/* Farm details */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Detalii fermă</Text>
        </View>

        <View style={styles.card}>
          {farm.areaHa && (
            <>
              <InfoRow label="Suprafață" value={`${farm.areaHa} ha`} />
              <View style={styles.divider} />
            </>
          )}
          {farm.description && (
            <>
              <InfoRow label="Descriere" value={farm.description} />
              <View style={styles.divider} />
            </>
          )}
          <InfoRow
            label="Proprietar"
            value={`${farm.owner.firstName} ${farm.owner.lastName}`}
          />
        </View>

        {/* Edit farm button */}
        <Pressable
          style={({ pressed }) => [
            styles.editFarmBtn,
            pressed && styles.editFarmBtnPressed,
          ]}
          onPress={() => navigation.navigate("EditFarm")}
        >
          <MaterialCommunityIcons
            name="layers-outline"
            size={18}
            color={colors.sageDark}
          />
          <Text style={styles.editFarmBtnText}>Editează ferma</Text>
        </Pressable>

        {/* Subdivisions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Sectoare</Text>
          <Pressable onPress={() => navigation.navigate("Subdivisions")}>
            <Text style={styles.sectionLink}>Vezi toate</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          {farm.subdivisions.map((sub, index) => (
            <React.Fragment key={sub.id}>
              <Pressable
                style={({ pressed }) => [
                  styles.subRow,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() =>
                  navigation.navigate("SubdivisionDetail", {
                    subdivisionId: sub.id,
                  })
                }
              >
                <View style={styles.subIcon}>
                  <MaterialCommunityIcons
                    name={
                      (SUBDIVISION_TYPE_ICON[sub.type] ??
                        "dots-horizontal") as any
                    }
                    size={16}
                    color={colors.sage}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.subName}>{sub.name}</Text>
                  <Text style={styles.subType}>
                    {SUBDIVISION_TYPE_LABEL[sub.type] ?? sub.type}
                  </Text>
                </View>
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={18}
                  color={colors.inkPale}
                />
              </Pressable>
              {index < farm.subdivisions.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}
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

  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: colors.warmWhite,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    alignItems: "center",
    gap: 4,
  },
  statCardPressed: { backgroundColor: colors.border },
  statLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 10,
    color: colors.inkPale,
    letterSpacing: 0.5,
  },
  statValue: {
    fontFamily: "Fraunces_400Regular",
    fontSize: 24,
    color: colors.ink,
    lineHeight: 28,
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
  sectionLink: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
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
  editFarmBtnPressed: { backgroundColor: colors.border },
  editFarmBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.sageDark,
  },

  subRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  subIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  subName: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
  subType: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
  },
});