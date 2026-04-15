import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { DonutChart, type DonutSegment } from "../../components/charts/DonutChart";
import { colors } from "../../theme/colors";
import { ANIMAL_PRODUCTION_LABELS, formatReportQuantity, formatReportRange } from "../../features/reports/reportDisplay";
import { RESOURCE_MOVEMENT_LABELS } from "../../features/resources/resourceDisplay";
import type {
  AnimalProductionReportResponse,
  CropProductionReportResponse,
  ResourceMovementReportResponse,
} from "../../features/reports/reportTypes";

const DONUT_COLORS = [
  colors.sageDark,
  colors.sageMid,
  "#B0823A",
  "#D7A53D",
  "#7A9E8E",
  "#C35A56",
];

function fmt(value: number) {
  return formatReportQuantity(value);
}

function buildDonutSegments<T>(
  items: T[],
  getLabel: (item: T) => string,
  getValue: (item: T) => number,
): { segments: DonutSegment[]; total: number } {
  const sorted = [...items]
    .filter((i) => getValue(i) > 0)
    .sort((a, b) => getValue(b) - getValue(a));
  const total = sorted.reduce((s, i) => s + getValue(i), 0);
  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((s, i) => s + getValue(i), 0);
  const segments: DonutSegment[] = top.map((item, idx) => ({
    label: getLabel(item),
    value: getValue(item),
    color: DONUT_COLORS[idx % DONUT_COLORS.length],
  }));
  if (rest > 0) segments.push({ label: "Altele", value: rest, color: colors.inkPale });
  return { segments, total };
}

export function ReportTab({ active, icon, label, onPress }: {
  active: boolean;
  icon: string;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [s.tab, active && s.tabActive, pressed && s.tabPressed]}
      onPress={onPress}
    >
      <MaterialCommunityIcons
        name={icon as any}
        size={14}
        color={active ? colors.warmWhite : colors.sageDark}
      />
      <Text style={[s.tabText, active && s.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={s.statCard}>
      <View style={s.statIcon}>
        <MaterialCommunityIcons name={icon as any} size={14} color={colors.sageDark} />
      </View>
      <Text style={s.statVal}>{value}</Text>
      <Text style={s.statLbl}>{label}</Text>
    </View>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={s.sectionHeader}>
      <Text style={s.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={s.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function EmptyResult({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={s.emptyBox}>
      <MaterialCommunityIcons name="chart-box-outline" size={24} color={colors.inkPale} />
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptySubtitle}>{subtitle}</Text>
    </View>
  );
}

function HBar({ label, value, max, unit }: {
  label?: string;
  value: number;
  max: number;
  unit?: string;
}) {
  const pct = max > 0 ? Math.max((value / max) * 100, 4) : 4;
  return (
    <View style={[s.barItem, !label && s.barItemCompact]}>
      <View style={[s.barHeader, !label && s.barHeaderNoLabel]}>
        {label ? <Text style={s.barName} numberOfLines={1}>{label}</Text> : null}
        <Text style={s.barVal}>{fmt(value)}{unit ? ` ${unit}` : ""}</Text>
      </View>
      <View style={s.barTrack}>
        <View style={[s.barFill, { width: `${pct}%` as any }]} />
      </View>
    </View>
  );
}

function UnitPills({ totalsByUnit }: {
  totalsByUnit: Array<{ unit: string; totalQuantity: number }>;
}) {
  if (totalsByUnit.length === 0) return null;
  return (
    <View style={s.pillsRow}>
      {totalsByUnit.map((t) => (
        <View key={t.unit} style={s.pill}>
          <Text style={s.pillVal}>{fmt(t.totalQuantity)}</Text>
          <Text style={s.pillUnit}> {t.unit}</Text>
        </View>
      ))}
    </View>
  );
}

export function ExportBar({
  canExportPdf,
  onExportPdf,
  canExportExcel,
  onExportExcel,
}: {
  canExportPdf: boolean;
  onExportPdf: () => void;
  canExportExcel: boolean;
  onExportExcel: () => void;
}) {
  return (
    <View style={s.exportBar}>
      <Pressable
        style={({ pressed }) => [
          s.exportBtn,
          !canExportPdf && s.exportBtnDisabled,
          canExportPdf && pressed && s.exportBtnPressed,
        ]}
        onPress={onExportPdf}
        disabled={!canExportPdf}
      >
        <MaterialCommunityIcons name="file-pdf-box" size={15} color={colors.inkSoft} />
        <Text style={s.exportBtnText}>Export PDF</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          s.exportBtn,
          !canExportExcel && s.exportBtnDisabled,
          canExportExcel && pressed && s.exportBtnPressed,
        ]}
        onPress={onExportExcel}
        disabled={!canExportExcel}
      >
        <MaterialCommunityIcons name="microsoft-excel" size={15} color={colors.inkSoft} />
        <Text style={s.exportBtnText}>Export Excel</Text>
      </Pressable>
    </View>
  );
}

export function CropsReport({
  report,
  cropLabel,
  showAllCropsDistribution,
  canExportPdf,
  onExportPdf,
  canExportExcel,
  onExportExcel,
}: {
  report: CropProductionReportResponse;
  cropLabel: string;
  showAllCropsDistribution: boolean;
  canExportPdf: boolean;
  onExportPdf: () => void;
  canExportExcel: boolean;
  onExportExcel: () => void;
}) {
  const hasData = report.items.length > 0;
  const { segments: cropSegments } = useMemo(
    () =>
      buildDonutSegments(
        report.items,
        (item) => item.cropName ?? item.cropId,
        (item) => item.totalQuantity,
      ),
    [report.items],
  );

  const maxQuantity = useMemo(
    () => Math.max(0, ...report.items.map((item) => item.totalQuantity)),
    [report.items],
  );

  const sortedItems = useMemo(
    () => [...report.items].sort((left, right) => right.totalQuantity - left.totalQuantity),
    [report.items],
  );

  return (
    <View style={s.reportWrap}>
      <View style={s.resultCard}>
        <SectionTitle
          title="Rezultate culturi"
          subtitle={`${formatReportRange(report.period.from, report.period.to)} · Cultură: ${cropLabel}`}
        />

        <View style={s.statGrid}>
          <StatCard icon="sprout" label="Culturi" value={String(report.items.length)} />
          <StatCard icon="file-document-outline" label="Înregistrări" value={String(report.totals.totalEntries)} />
          <StatCard icon="ruler" label="Unități" value={String(report.totalsByUnit.length)} />
        </View>

        {hasData && (
          <>
            <Text style={s.groupLabel}>Total recoltat pe unitate</Text>
            <UnitPills totalsByUnit={report.totalsByUnit} />
          </>
        )}
      </View>

      {hasData ? (
        <>
          {showAllCropsDistribution ? (
            <View style={s.resultCard}>
              <SectionTitle title="Distribuție culturi (%)" />
              <DonutChart
                segments={cropSegments}
                centerLabel="Culturi"
                centerValue={String(report.items.length)}
                emptyLabel="Fără culturi"
              />
            </View>
          ) : null}

          <View style={s.resultCard}>
            <SectionTitle title="Recoltat pe culturi" />

            <View style={s.cropCardStack}>
              {sortedItems.map((item) => (
                <View key={item.cropId} style={s.cropCard}>
                  <View style={s.cropCardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.cropCardTitle} numberOfLines={1}>
                        {item.cropName ?? item.cropId}
                      </Text>
                      <Text style={s.cropCardMeta} numberOfLines={1}>
                        {item.cropVariety ? `${item.cropVariety} · ` : ""}
                        {item.subdivision?.name ?? "Fără subdiviziune"} · {item.entriesCount} înregistrări
                      </Text>
                    </View>
                  </View>

                  <HBar
                    label={undefined}
                    value={item.totalQuantity}
                    max={maxQuantity}
                    unit={item.unit ?? undefined}
                  />
                </View>
              ))}
            </View>
          </View>
        </>
      ) : (
        <EmptyResult
          title="Nicio recoltă"
          subtitle="Nu există date de recoltat în perioada și filtrele selectate."
        />
      )}

      <ExportBar
        canExportPdf={canExportPdf}
        onExportPdf={onExportPdf}
        canExportExcel={canExportExcel}
        onExportExcel={onExportExcel}
      />
    </View>
  );
}

export function AnimalsReport({
  report,
  speciesLabel,
  subdivisionLabel,
  animalLabel,
  canExportPdf,
  onExportPdf,
  canExportExcel,
  onExportExcel,
}: {
  report: AnimalProductionReportResponse;
  speciesLabel: string;
  subdivisionLabel: string;
  animalLabel: string;
  canExportPdf: boolean;
  onExportPdf: () => void;
  canExportExcel: boolean;
  onExportExcel: () => void;
}) {
  const { segments } = buildDonutSegments(
    report.totalsByMetric,
    (item) => `${ANIMAL_PRODUCTION_LABELS[item.metricType]} · ${item.unit}`,
    (item) => item.totalQuantity,
  );

  const hasData = report.totalsByMetric.length > 0;

  const totalsByUnit = useMemo(() => {
    const map = new Map<
      string,
      { unit: string; totalQuantity: number; totalEntries: number }
    >();

    for (const item of report.items) {
      const unit = item.unit ?? "fără unitate";
      const current = map.get(unit);

      if (!current) {
        map.set(unit, {
          unit,
          totalQuantity: item.totalQuantity,
          totalEntries: item.entriesCount,
        });
        continue;
      }

      current.totalQuantity += item.totalQuantity;
      current.totalEntries += item.entriesCount;
    }

    return Array.from(map.values());
  }, [report.items]);

  const byMetric = useMemo(() => {
    const map: Record<string, { label: string; items: typeof report.items }> = {};
    for (const item of report.items) {
      const key = `${item.metricType}::${item.unit}`;
      if (!map[key]) {
        map[key] = {
          label: `${ANIMAL_PRODUCTION_LABELS[item.metricType]} (${item.unit})`,
          items: [],
        };
      }
      map[key].items.push(item);
    }
    return map;
  }, [report.items]);

  return (
    <View style={s.reportWrap}>
      <View style={s.resultCard}>
        <SectionTitle
          title="Rezultate animale"
          subtitle={`${formatReportRange(report.period.from, report.period.to)} · ${speciesLabel}`}
        />

        <View style={s.statGrid}>
          <StatCard icon="shape-outline" label="Tipuri" value={String(report.totalsByMetric.length)} />
          <StatCard icon="file-document-outline" label="Înregistrări" value={String(report.items.length)} />
          <StatCard icon="paw" label="Animale" value={String(new Set(report.items.map((i) => i.animalId)).size)} />
        </View>

        {hasData && (
          <View style={s.totalHighlight}>
            <Text style={s.totalHighlightLabel}>Total producție pe unități</Text>
            <UnitPills totalsByUnit={totalsByUnit} />
          </View>
        )}

        {(subdivisionLabel !== "Toate" || animalLabel !== "Toate") && (
          <View style={s.filterChips}>
            {subdivisionLabel !== "Toate" && (
              <View style={s.chip}><Text style={s.chipText}>Subdiviziune: {subdivisionLabel}</Text></View>
            )}
            {animalLabel !== "Toate" && (
              <View style={s.chip}><Text style={s.chipText}>Animal: {animalLabel}</Text></View>
            )}
          </View>
        )}
      </View>

      {hasData ? (
        <>
          <View style={s.resultCard}>
            <SectionTitle title="Distribuție pe categorii de producție" />
            <DonutChart
              segments={segments}
              centerLabel="Categorii"
              centerValue={String(report.totalsByMetric.length)}
              emptyLabel="Fără producție"
            />
          </View>

          {Object.entries(byMetric).map(([key, { label, items }]) => {
            const max = Math.max(...items.map((i) => i.totalQuantity));
            const [, unit] = key.split("::");
            return (
              <View key={key} style={s.resultCard}>
                <SectionTitle title={label} />
                {items.slice(0, 8).map((item) => (
                  <HBar
                    key={`${item.animalId}-${key}`}
                    label={item.animalCode
                      ? `${item.animalCode}${item.animalName ? ` · ${item.animalName}` : ""}`
                      : item.animalId}
                    value={item.totalQuantity}
                    max={max}
                    unit={unit}
                  />
                ))}
              </View>
            );
          })}
        </>
      ) : (
        <EmptyResult
          title="Nicio producție"
          subtitle="Nu există date de producție în perioada și filtrele selectate."
        />
      )}

      <ExportBar
        canExportPdf={canExportPdf}
        onExportPdf={onExportPdf}
        canExportExcel={canExportExcel}
        onExportExcel={onExportExcel}
      />
    </View>
  );
}

export function ResourcesReport({
  report,
  movementLabel,
  canExportPdf,
  onExportPdf,
  canExportExcel,
  onExportExcel,
}: {
  report: ResourceMovementReportResponse;
  movementLabel: string;
  canExportPdf: boolean;
  onExportPdf: () => void;
  canExportExcel: boolean;
  onExportExcel: () => void;
}) {
  const hasData = report.items.length > 0;

  const movementColors: Record<string, string> = {
    IN: colors.sageDark,
    OUT: "#C35A56",
    ADJUSTMENT: "#B0823A",
  };

  const movementIcons: Record<string, string> = {
    IN: "arrow-down-circle-outline",
    OUT: "arrow-up-circle-outline",
    ADJUSTMENT: "tune-variant",
  };

  const shownTypes = report.totalsByType.filter((t) =>
    movementLabel === "Toate" || t.type === report.filters.movementType,
  );

  return (
    <View style={s.reportWrap}>
      <View style={s.resultCard}>
        <SectionTitle
          title="Rezultate resurse"
          subtitle={`${formatReportRange(report.period.from, report.period.to)} · ${movementLabel}`}
        />

        <View style={s.statGrid}>
          <StatCard icon="swap-horizontal" label="Înregistrări" value={String(report.totals.totalEntries)} />
          <StatCard icon="package-variant" label="Resurse" value={String(new Set(report.items.map((i) => i.resourceId)).size)} />
          <StatCard icon="ruler" label="Unități" value={String(report.totalsByUnit.length)} />
        </View>

        {hasData && (
          <>
            <Text style={s.groupLabel}>Total pe unitate (toate tipurile)</Text>
            <UnitPills totalsByUnit={report.totalsByUnit} />
          </>
        )}
      </View>

      {hasData ? (
        <>
          {shownTypes.map((typeSum) => {
            const typeItems = report.items.filter((i) => i.movementType === typeSum.type);
            const color = movementColors[typeSum.type] ?? colors.sageDark;
            const icon = movementIcons[typeSum.type] ?? "swap-horizontal";

            const byUnit: Record<string, typeof typeItems> = {};
            for (const item of typeItems) {
              const u = item.unit ?? "—";
              if (!byUnit[u]) byUnit[u] = [];
              byUnit[u].push(item);
            }

            if (typeItems.length === 0) return null;

            return (
              <View key={typeSum.type} style={s.resultCard}>
                <View style={s.movTypeHeader}>
                  <MaterialCommunityIcons name={icon as any} size={16} color={color} />
                  <Text style={[s.movTypeTitle, { color }]}>
                    {RESOURCE_MOVEMENT_LABELS[typeSum.type]}
                  </Text>
                  <Text style={s.movTypeMeta}>
                    {typeItems.length} resurse · {typeSum.totalEntries} înreg.
                  </Text>
                </View>

                <UnitPills totalsByUnit={typeSum.totalsByUnit} />

                {Object.entries(byUnit).map(([unit, items]) => {
                  const max = Math.max(...items.map((i) => i.totalQuantity));
                  return (
                    <View key={unit} style={{ marginTop: 10 }}>
                      <Text style={s.groupLabel}>{unit}</Text>
                      {items.slice(0, 6).map((item) => (
                        <HBar
                          key={`${item.resourceId}-${typeSum.type}`}
                          label={item.resourceName ?? item.resourceId}
                          value={item.totalQuantity}
                          max={max}
                          unit={unit}
                        />
                      ))}
                    </View>
                  );
                })}
              </View>
            );
          })}
        </>
      ) : (
        <EmptyResult
          title="Nicio mișcare"
          subtitle="Nu există mișcări de resurse în perioada și filtrele selectate."
        />
      )}

      <ExportBar
        canExportPdf={canExportPdf}
        onExportPdf={onExportPdf}
        canExportExcel={canExportExcel}
        onExportExcel={onExportExcel}
      />
    </View>
  );
}

const s = StyleSheet.create({
  reportWrap: { gap: 10 },
  resultCard: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: { backgroundColor: colors.sageDark, borderColor: colors.sageDark },
  tabPressed: { opacity: 0.9 },
  tabText: { fontFamily: "DMSans_500Medium", fontSize: 12, color: colors.sageDark },
  tabTextActive: { color: colors.warmWhite },
  sectionHeader: { gap: 2 },
  sectionTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.ink,
  },
  sectionSubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    lineHeight: 17,
  },
  statGrid: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  statCard: {
    flex: 1,
    minWidth: "29%",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    padding: 10,
    gap: 4,
  },
  statIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  statVal: { fontFamily: "Fraunces_300Light", fontSize: 18, color: colors.ink },
  statLbl: { fontFamily: "DMSans_400Regular", fontSize: 11, color: colors.inkSoft },
  groupLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkSoft,
  },
  totalHighlight: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    padding: 12,
    gap: 10,
  },
  totalHighlightLabel: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.ink,
  },
  pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  pill: {
    flexDirection: "row",
    alignItems: "baseline",
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillVal: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.ink,
  },
  pillUnit: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: colors.inkSoft,
  },
  barItem: { gap: 5 },
  barItemCompact: { gap: 3 },
  barHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  barHeaderNoLabel: { justifyContent: "flex-end" },
  barName: { fontFamily: "DMSans_500Medium", fontSize: 13, color: colors.ink, flex: 1 },
  barVal: { fontFamily: "DMSans_600SemiBold", fontSize: 11, color: colors.inkSoft },
  barTrack: {
    height: 8,
    backgroundColor: colors.cream,
    borderRadius: 4,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  barFill: { height: "100%", borderRadius: 4, backgroundColor: colors.sageDark },
  cropCardStack: {
    gap: 10,
  },
  cropCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    padding: 12,
    gap: 8,
  },
  cropCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  cropCardTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.ink,
  },
  cropCardMeta: {
    marginTop: 2,
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: colors.inkSoft,
  },
  movTypeHeader: { flexDirection: "row", alignItems: "center", gap: 6 },
  movTypeTitle: { fontFamily: "DMSans_600SemiBold", fontSize: 14 },
  movTypeMeta: { fontFamily: "DMSans_400Regular", fontSize: 11, color: colors.inkSoft, marginLeft: "auto" },
  filterChips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    backgroundColor: colors.cream,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { fontFamily: "DMSans_400Regular", fontSize: 12, color: colors.inkSoft },
  exportBar: { flexDirection: "row", gap: 8 },
  exportBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
  },
  exportBtnDisabled: {
    opacity: 0.55,
  },
  exportBtnPressed: {
    opacity: 0.85,
  },
  exportBtnText: { fontFamily: "DMSans_500Medium", fontSize: 12, color: colors.inkSoft },
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    gap: 6,
  },
  emptyTitle: { fontFamily: "DMSans_600SemiBold", fontSize: 14, color: colors.ink },
  emptySubtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    textAlign: "center",
    lineHeight: 18,
  },
});
