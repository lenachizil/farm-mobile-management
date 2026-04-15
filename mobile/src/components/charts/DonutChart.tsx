import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

import { colors } from "../../theme/colors";

export type DonutSegment = {
  label: string;
  value: number;
  color: string;
};

type Props = {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
  centerLabel: string;
  centerValue: string;
  emptyLabel?: string;
};

export function DonutChart({
  segments,
  size = 180,
  strokeWidth = 20,
  centerLabel,
  centerValue,
  emptyLabel = "Nu există date",
}: Props) {
  const filteredSegments = useMemo(
    () => segments.filter((segment) => segment.value > 0),
    [segments],
  );

  const total = useMemo(
    () => filteredSegments.reduce((sum, segment) => sum + segment.value, 0),
    [filteredSegments],
  );

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  return (
    <View style={styles.container}>
      <View style={[styles.chartWrap, { width: size, height: size }]}>
        <Svg width={size} height={size}>
          <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={colors.border}
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {filteredSegments.map((segment) => {
              const strokeDasharray = `${(segment.value / total) * circumference} ${circumference}`;
              const dashOffset = -offset;
              offset += (segment.value / total) * circumference;

              return (
                <Circle
                  key={segment.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={segment.color}
                  strokeWidth={strokeWidth}
                  fill="transparent"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                />
              );
            })}
          </G>
        </Svg>

        <View style={styles.center} pointerEvents="none">
          <Text style={styles.centerLabel}>{centerLabel}</Text>
          <Text style={styles.centerValue}>{centerValue}</Text>
          <Text style={styles.centerHint} numberOfLines={1}>
            {total > 0 ? `${filteredSegments.length} categorii` : emptyLabel}
          </Text>
        </View>
      </View>

      <View style={styles.legend}>
        {filteredSegments.map((segment) => {
          const percent = total > 0 ? Math.round((segment.value / total) * 100) : 0;

          return (
            <View key={`${segment.label}-${segment.value}`} style={styles.legendItem}>
              <View style={styles.legendLeft}>
                <View style={[styles.dot, { backgroundColor: segment.color }]} />
                <Text style={styles.legendLabel} numberOfLines={1}>
                  {segment.label}
                </Text>
              </View>
              <Text style={styles.legendValue}>{percent}%</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    alignItems: "center",
  },
  chartWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  centerLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkSoft,
  },
  centerValue: {
    marginTop: 2,
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: colors.ink,
  },
  centerHint: {
    marginTop: 2,
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: colors.inkPale,
  },
  legend: {
    width: "100%",
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  legendLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  legendLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.ink,
    flex: 1,
  },
  legendValue: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: colors.inkSoft,
  },
});
