import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";

function HubCard({
  icon,
  title,
  subtitle,
  onPress,
  disabled,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && !disabled && styles.cardPressed,
        disabled && styles.cardDisabled,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons
          name={icon as any}
          size={24}
          color={disabled ? colors.inkPale : colors.sageDark}
        />
      </View>

      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>

      <View style={styles.cardBottomRow}>
        <Text style={styles.cardCta}>
          {disabled ? "În curând" : "Deschide"}
        </Text>
        <MaterialCommunityIcons
          name="chevron-right"
          size={18}
          color={disabled ? colors.inkPale : colors.sageDark}
        />
      </View>
    </Pressable>
  );
}

export function ResourcesHubScreen({ navigation }: any) {
  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Resurse</Text>
        <Text style={styles.subtitle}>
          Alege compartimentul cu care vrei să lucrezi
        </Text>
      </View>

      <View style={styles.grid}>
        <HubCard
          icon="package-variant-closed"
          title="Resurse consumabile"
          subtitle="Stocuri, prag minim și mișcări"
          onPress={() => navigation.navigate("ResourcesList")}
        />

        <HubCard
          icon="sprout"
          title="Culturi"
          subtitle="Loturi, recoltări și randament"
          onPress={() => navigation.navigate("CropsPlaceholder")}
          disabled
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    gap: 4,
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

  grid: {
    paddingHorizontal: 20,
    gap: 12,
  },
  card: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  cardPressed: {
    backgroundColor: colors.border,
  },
  cardDisabled: {
    opacity: 0.75,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  cardTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 16,
    color: colors.ink,
  },
  cardSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
  cardBottomRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardCta: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },
});
