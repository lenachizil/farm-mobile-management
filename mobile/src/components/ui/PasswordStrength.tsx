import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import { STRENGTH_BAR_COLORS } from "../../utils/passwordStrength";

export function RequirementRow({ ok, text }: { ok: boolean; text: string }) {
  return (
    <View style={styles.reqRow}>
      <View style={[styles.reqIcon, ok ? styles.reqIconOk : styles.reqIconOff]}>
        <Text style={[styles.reqIconText, ok ? styles.reqIconTextOk : styles.reqIconTextOff]}>
          ✓
        </Text>
      </View>
      <Text style={[styles.reqText, !ok && styles.reqTextMuted]}>{text}</Text>
    </View>
  );
}

export function StrengthBars({ score }: { score: 0 | 1 | 2 | 3 | 4 }) {
  const barColors =
    score > 0
      ? STRENGTH_BAR_COLORS[score as 1 | 2 | 3 | 4]
      : Array(4).fill(colors.border);

  return (
    <View style={styles.barsRow}>
      {barColors.map((color, i) => (
        <View key={i} style={[styles.bar, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  reqRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  reqIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  reqIconOk: { borderColor: colors.sageDark },
  reqIconOff: { borderColor: colors.border },
  reqIconText: { fontSize: 9, lineHeight: 11 },
  reqIconTextOk: { color: colors.sageDark },
  reqIconTextOff: { color: colors.border },
  reqText: {
    fontFamily: "DMSans_400Regular",
    color: colors.inkSoft,
    fontSize: 13,
  },
  reqTextMuted: { opacity: 0.6 },

  barsRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  bar: {
    height: 4,
    flex: 1,
    borderRadius: 999,
  },
});
