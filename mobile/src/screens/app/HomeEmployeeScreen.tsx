import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import { Screen } from "../../components/layout/Screen";
import { useGetMeQuery } from "../../features/auth/authApi";

function QuickRow({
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
        styles.quickRow,
        pressed && styles.quickRowPressed,
      ]}
      onPress={onPress}
    >
      <View style={styles.quickIcon}>
        <MaterialCommunityIcons
          name={icon as any}
          size={18}
          color={colors.sage}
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

export function HomeEmployeeScreen({ navigation }: any) {
  const { data: me } = useGetMeQuery();
  const firstName = me?.firstName ?? "";
  const lastName = me?.lastName ?? "";
  const subdivisionName = me?.subdivision?.name ?? "";

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Salut,</Text>
          <Text style={styles.name}>
            {firstName} {lastName}
          </Text>
          <View style={styles.badgeRow}>
            <View style={styles.badgeGreen}>
              <MaterialCommunityIcons
                name="account-outline"
                size={11}
                color={colors.warmWhite}
              />
              <Text style={styles.badgeGreenText}>Angajat</Text>
            </View>
            {subdivisionName ? (
              <View style={styles.badgeOutline}>
                <MaterialCommunityIcons
                  name="layers-outline"
                  size={11}
                  color={colors.inkSoft}
                />
                <Text style={styles.badgeOutlineText}>{subdivisionName}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <Text style={styles.sectionLabel}>ACCES RAPID</Text>

        <View style={styles.card}>
          <QuickRow
            icon="cow"
            title="Animale"
            subtitle="Efectivul subdiviziunii"
            onPress={() => navigation.navigate("Animale")}
          />
          <View style={styles.divider} />
          <QuickRow
            icon="package-variant-closed"
            title="Resurse"
            subtitle="Stocuri și materiale"
            onPress={() => navigation.navigate("Resurse")}
          />
          <View style={styles.divider} />
          <QuickRow
            icon="checkbox-marked-outline"
            title="Sarcini"
            subtitle="Activități planificate"
            onPress={() => navigation.navigate("Sarcini")}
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
    backgroundColor: colors.border,
    paddingTop: 28,
    paddingBottom: 24,
    paddingHorizontal: 20,
    gap: 4,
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
    marginBottom: 4,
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
    paddingHorizontal: 20,
  },

  card: {
    marginHorizontal: 20,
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
    backgroundColor: colors.border,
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
