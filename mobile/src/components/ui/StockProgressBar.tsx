import React from "react";
import { StyleSheet, View } from "react-native";
import { colors } from "../../theme/colors";

type Props = {
  progressPercent: number;
  level: "danger" | "warning" | "good";
};

function getLevelColor(level: Props["level"]) {
  if (level === "danger") return colors.danger;
  if (level === "warning") return colors.strengthMedium;
  return colors.sage;
}

export function StockProgressBar({ progressPercent, level }: Props) {
  return (
    <View style={styles.track}>
      <View
        style={[
          styles.fill,
          {
            width: `${Math.max(4, Math.min(progressPercent, 100))}%`,
            backgroundColor: getLevelColor(level),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
});
