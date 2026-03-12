import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme/colors";

interface InfoRowProps {
  label: string;
  value: string;
  variant?: "tile" | "row";
}

export function InfoRow({ label, value, variant = "row" }: InfoRowProps) {
  if (variant === "tile") {
    return (
      <View style={styles.tile}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Text style={styles.tileValue} numberOfLines={1}>
          {value}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Tile variant 
  tile: {
    flex: 1,
    gap: 4,
  },
  tileLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
  },
  tileValue: {
    fontFamily: "DMSans_700Bold",
    fontSize: 16,
    color: colors.ink,
  },

  // Row variant
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 24,
  },
  rowLabel: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    flex: 1,
  },
  rowValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
    textAlign: "right",
    flex: 1,
  },
});