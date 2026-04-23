import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { useGetMeQuery } from "../../features/auth/authApi";
import { useGetNotificationsQuery } from "../../features/notifications/notificationApi";

function ManageCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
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
      <View style={styles.manageIconWrap}>
        <MaterialCommunityIcons
          name={icon as any}
          size={22}
          color={colors.sage}
        />
      </View>
      <Text style={styles.manageTitle}>{title}</Text>
      <Text style={styles.manageSub}>{subtitle}</Text>
    </Pressable>
  );
}

function QuickAccessCard({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.quickCard,
        pressed && styles.quickCardPressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.quickCardIconWrap}>
        <MaterialCommunityIcons
          name={icon as any}
          size={20}
          color={colors.sage}
        />
      </View>

      <View style={styles.quickCardContent}>
        <Text style={styles.quickCardTitle}>{title}</Text>
        <Text style={styles.quickCardSubtitle}>{subtitle}</Text>
      </View>

      <MaterialCommunityIcons
        name="chevron-right"
        size={18}
        color={colors.inkPale}
        style={styles.quickCardChevron}
      />
    </Pressable>
  );
}

export function HomeOwnerScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const scrollBottomPadding = 24 + tabBarHeight;
  const { data: me } = useGetMeQuery();
  const { data: unreadNotifications = [] } = useGetNotificationsQuery({
    unreadOnly: true,
  });

  const firstName = me?.firstName ?? "";
  const lastName = me?.lastName ?? "";
  const farmName = me?.farmOwned?.name ?? "";

  return (
    <Screen edges={["left", "right"]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: scrollBottomPadding },
        ]}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { paddingTop: insets.top + 28 }]}>
          <View style={styles.headerTopRow}>
            <View>
              <Text style={styles.greeting}>Salut,</Text>
              <Text style={styles.name}>
                {firstName} {lastName}
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.notificationIconBtn,
                pressed && styles.notificationIconBtnPressed,
              ]}
              onPress={() =>
                navigation.navigate("Profil", { screen: "NotificationsList" })
              }
            >
              <MaterialCommunityIcons
                name="bell-outline"
                size={20}
                color={colors.sageDark}
              />
              {unreadNotifications.length > 0 ? (
                <View style={styles.notificationDot} />
              ) : null}
            </Pressable>
          </View>

          <View style={styles.badgeRow}>
            <View style={styles.badgeGreen}>
              <MaterialCommunityIcons
                name="leaf"
                size={11}
                color={colors.warmWhite}
              />
              <Text style={styles.badgeGreenText}>Proprietar</Text>
            </View>
            {farmName ? (
              <View style={styles.badgeOutline}>
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={11}
                  color={colors.inkSoft}
                />
                <Text style={styles.badgeOutlineText}>{farmName}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <Text style={styles.sectionLabel}>GESTIONARE FERMĂ</Text>

        <View style={styles.manageGrid}>
          <ManageCard
            icon="leaf"
            title="Ferma mea"
            subtitle="Detalii și setări"
            onPress={() =>
              navigation.navigate("Fermă", { screen: "FarmOverview" })
            }
          />
          <ManageCard
            icon="layers-outline"
            title="Subdiviziuni"
            subtitle="Gestionare sectoare"
            onPress={() =>
              navigation.navigate("Fermă", { screen: "Subdivisions" })
            }
          />
          <ManageCard
            icon="account-group-outline"
            title="Angajați"
            subtitle="Echipa fermei"
            onPress={() =>
              navigation.navigate("Fermă", { screen: "Employees" })
            }
          />
          <ManageCard
            icon="chart-bar"
            title="Rapoarte"
            subtitle="Analiză & export"
            onPress={() => navigation.navigate("Fermă", { screen: "Reports" })}
          />
        </View>

        <Text style={styles.sectionLabel}>ACCES RAPID</Text>

        <View style={styles.quickList}>
          <QuickAccessCard
            icon="clipboard-check-outline"
            title="Sarcini"
            subtitle="Urmărește și creează taskuri"
            onPress={() =>
              navigation.navigate("Fermă", { screen: "TasksList" })
            }
          />
          <QuickAccessCard
            icon="cow"
            title="Animale"
            subtitle="Gestionare animale"
            onPress={() => navigation.navigate("Animale")}
          />
          <QuickAccessCard
            icon="beaker-outline"
            title="Resurse consumabile"
            subtitle="Stocuri de lucru"
            onPress={() =>
              navigation.navigate("Resurse", { screen: "ResourcesList" })
            }
          />
          <QuickAccessCard
            icon="sprout"
            title="Culturi"
            subtitle="Loturi și recoltări"
            onPress={() =>
              navigation.navigate("Resurse", { screen: "CropsList" })
            }
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: 40,
    gap: 12,
  },

  header: {
    backgroundColor: "#DDEBDD",
    paddingBottom: 24,
    paddingHorizontal: 20,
    gap: 4,
    marginBottom: 4,
  },
  headerTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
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
    marginBottom: 2,
  },
  notificationIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  notificationIconBtnPressed: {
    backgroundColor: "#F4F9F4",
  },
  notificationDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.danger,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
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
    backgroundColor: "rgba(253,251,248,0.94)",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(253,251,248,0.2)",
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
    paddingHorizontal: 20,
  },

  manageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingHorizontal: 20,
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
    backgroundColor: colors.border,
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

  quickList: {
    gap: 10,
    paddingHorizontal: 20,
  },
  quickCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  quickCardPressed: { backgroundColor: colors.border },
  quickCardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  quickCardTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  quickCardContent: {
    flex: 1,
  },
  quickCardSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 1,
  },
  quickCardChevron: {
    marginLeft: 8,
  },
});
