import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { AppButton } from "../../components/ui/AppButton";

// --- Mock data ---
const MOCK_USER = { firstName: "Ion", lastName: "Moraru", role: "OWNER" };
const MOCK_FARM = { name: "Ferma Codru" };
const MOCK_STATS = {
  subdivisions: 4,
  employees: 6,
  animals: 124,
  resourcesAlert: 2,
  tasksActive: 37,
  tasksNew: 5,
};

function ManageCard({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.manageCard,
        pressed && styles.manageCardPressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.manageIconWrap, { backgroundColor: iconBg }]}>
        <MaterialCommunityIcons
          name={icon as any}
          size={22}
          color={iconColor}
        />
      </View>
      <Text style={styles.manageTitle}>{title}</Text>
      <Text style={styles.manageSub}>{subtitle}</Text>
    </Pressable>
  );
}

function QuickRow({
  icon,
  iconColor,
  iconBg,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.quickRow,
        pressed && styles.quickRowPressed,
      ]}
      onPress={onPress}
    >
      <View style={[styles.quickIcon, { backgroundColor: iconBg }]}>
        <MaterialCommunityIcons
          name={icon as any}
          size={18}
          color={iconColor}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.quickTitle}>{title}</Text>
        <Text style={styles.quickSub}>{subtitle}</Text>
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color={colors.inkPale}
      />
    </Pressable>
  );
}

export function HomeOwnerScreen({ navigation }: any) {
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Salut,</Text>
            <Text style={styles.name}>
              {MOCK_USER.firstName} {MOCK_USER.lastName}
            </Text>
            <View style={styles.badgeRow}>
              <View style={styles.badgeGreen}>
                <MaterialCommunityIcons
                  name="leaf"
                  size={11}
                  color={colors.warmWhite}
                />
                <Text style={styles.badgeGreenText}>Proprietar</Text>
              </View>
              <View style={styles.badgeOutline}>
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={11}
                  color={colors.inkSoft}
                />
                <Text style={styles.badgeOutlineText}>{MOCK_FARM.name}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Gestionare fermă */}
        <Text style={styles.sectionLabel}>GESTIONARE FERMĂ</Text>

        <View style={styles.manageGrid}>
          <ManageCard
            icon="leaf"
            iconColor={colors.sage}
            iconBg="#E8F4EC"
            title="Ferma mea"
            subtitle="Detalii și setări"
            onPress={() => navigation.navigate("FarmOverview")}
          />
          <ManageCard
            icon="layers-outline"
            iconColor="#6B7FD4"
            iconBg="#ECEFFE"
            title="Subdiviziuni"
            subtitle={`${MOCK_STATS.subdivisions} sectoare active`}
            onPress={() => navigation.navigate("Subdivisions")}
          />
          <ManageCard
            icon="account-group-outline"
            iconColor={colors.sage}
            iconBg="#E8F4EC"
            title="Angajați"
            subtitle={`${MOCK_STATS.employees} activi`}
            onPress={() => navigation.navigate("Employees")}
          />
          <ManageCard
            icon="chart-bar"
            iconColor="#C4873A"
            iconBg="#FDF3E7"
            title="Rapoarte"
            subtitle="Analiză & export"
            onPress={() => {}}
          />
        </View>

        {/* Acces rapid */}
        <Text style={styles.sectionLabel}>ACCES RAPID</Text>

        <View style={styles.card}>
          <QuickRow
            icon="cow"
            iconColor="#5A8F6A"
            iconBg="#E8F4EC"
            title="Animale"
            subtitle={`${MOCK_STATS.animals} înregistrate`}
            onPress={() => {}}
          />
          <View style={styles.divider} />
          <QuickRow
            icon="package-variant-closed"
            iconColor="#6B7FD4"
            iconBg="#ECEFFE"
            title="Resurse"
            subtitle={`${MOCK_STATS.resourcesAlert} sub prag minim`}
            onPress={() => {}}
          />
          <View style={styles.divider} />
          <QuickRow
            icon="checkbox-marked-outline"
            iconColor="#C4873A"
            iconBg="#FDF3E7"
            title="Sarcini"
            subtitle={`${MOCK_STATS.tasksActive} active, ${MOCK_STATS.tasksNew} noi`}
            onPress={() => {}}
          />
        </View>
        <AppButton
          title="Profil"
          onPress={() => navigation.navigate("Profile")}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 12,
  },

  header: {
    marginBottom: 4,
  },
  greeting: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.inkSoft,
  },
  name: {
    fontFamily: "Fraunces_300Light",
    fontSize: 30,
    color: colors.ink,
    lineHeight: 36,
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
  },
  badgeGreen: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.sage,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeGreenText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.warmWhite,
  },
  badgeOutline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.warmWhite,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeOutlineText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkSoft,
  },

  sectionLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 11,
    color: colors.inkPale,
    letterSpacing: 0.6,
    marginTop: 4,
  },

  manageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  manageCard: {
    width: "47.5%",
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  manageCardPressed: { backgroundColor: colors.border },
  manageIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  manageTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 15,
    color: colors.ink,
  },
  manageSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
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
    marginLeft: 60,
  },

  quickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  quickRowPressed: { backgroundColor: colors.border },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  quickTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  quickSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
});
