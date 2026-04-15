import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ViewShot from "react-native-view-shot";

import { Screen } from "../../components/layout/Screen";
import { AppButton } from "../../components/ui/AppButton";
import { BackLink } from "../../components/ui/BackLink";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import { useGetCropsQuery } from "../../features/crops/cropApi";
import { useGetMyAnimalsQuery } from "../../features/animals/animalApi";
import { useGetResourcesQuery } from "../../features/resources/resourceApi";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";
import { ANIMAL_SPECIES_LABELS } from "../../features/animals/animalDisplay";
import { RESOURCE_CATEGORY_LABELS, RESOURCE_MOVEMENT_LABELS } from "../../features/resources/resourceDisplay";
import {
  REPORT_MOVEMENT_OPTIONS,
  REPORT_TYPE_ICONS,
  REPORT_TYPE_OPTIONS,
} from "../../features/reports/reportDisplay";
import {
  useLazyGetAnimalsProductionReportQuery,
  useLazyGetCropsProductionReportQuery,
  useLazyGetResourcesMovementReportQuery,
} from "../../features/reports/reportApi";
import { exportReportToExcel } from "../../features/reports/reportExcelExport";
import { exportReportToPdf } from "../../features/reports/reportPdfExport";
import type { ReportType } from "../../features/reports/reportTypes";
import type { AnimalSpecies } from "../../features/animals/animalTypes";
import type { ResourceMovementType } from "../../features/resources/resourceTypes";
import type {
  AnimalProductionReportResponse,
  CropProductionReportResponse,
  ResourceMovementReportResponse,
} from "../../features/reports/reportTypes";
import { formatIsoDateLabel, startOfMonth, toIsoDate } from "./reportDateUtils";
import {
  AnimalsReport,
  CropsReport,
  EmptyResult,
  ReportTab,
  ResourcesReport,
} from "./ReportSections";

export function ReportsScreen({ navigation }: any) {
  const reportViewShotRef = useRef<ViewShot>(null);
  const [activeReport, setActiveReport] = useState<ReportType>("CROPS");
  const [fromDate, setFromDate] = useState(startOfMonth());
  const [toDate, setToDate] = useState(new Date());
  const [filtersOpen, setFiltersOpen] = useState(true);

  const [cropId, setCropId] = useState("all");
  const [species, setSpecies] = useState<AnimalSpecies | "all">("all");
  const [subdivisionId, setSubdivisionId] = useState("all");
  const [animalId, setAnimalId] = useState("all");
  const [resourceId, setResourceId] = useState("all");
  const [movementType, setMovementType] = useState<ResourceMovementType | "all">("all");

  const { data: farm } = useGetMyFarmQuery();
  const { data: crops = [] } = useGetCropsQuery();
  const { data: animals = [] } = useGetMyAnimalsQuery();
  const { data: resources = [] } = useGetResourcesQuery();
  const { data: subdivisions = [] } = useGetMySubdivisionsQuery();

  const [loadCrops, cropsReport] = useLazyGetCropsProductionReportQuery();
  const [loadAnimals, animalsReport] = useLazyGetAnimalsProductionReportQuery();
  const [loadResources, resourcesReport] = useLazyGetResourcesMovementReportQuery();

  const cropOptions = useMemo(() => [
    { id: "all", label: "Toate culturile" },
    ...crops.map((c) => ({ id: c.id, label: `${c.name} · ${c.seasonYear}` })),
  ], [crops]);

  const animalOptions = useMemo(() => [
    { id: "all", label: "Toate animalele" },
    ...animals.map((a) => ({
      id: a.id,
      label: `${a.code}${a.name ? ` · ${a.name}` : ""}`,
    })),
  ], [animals]);

  const subdivisionOptions = useMemo(() => [
    { id: "all", label: "Toate subdiviziunile" },
    ...subdivisions.map((sub) => ({ id: sub.id, label: sub.name })),
  ], [subdivisions]);

  const resourceOptions = useMemo(() => [
    { id: "all", label: "Toate resursele" },
    ...resources.map((r) => ({
      id: r.id,
      label: `${r.name} · ${RESOURCE_CATEGORY_LABELS[r.category]}`,
    })),
  ], [resources]);

  const isLoading =
    (activeReport === "CROPS" && cropsReport.isFetching) ||
    (activeReport === "ANIMALS" && animalsReport.isFetching) ||
    (activeReport === "RESOURCES" && resourcesReport.isFetching);

  async function generate() {
    const params = { fromDate: toIsoDate(fromDate), toDate: toIsoDate(toDate) };
    try {
      if (activeReport === "CROPS") {
        await loadCrops({ ...params, ...(cropId !== "all" ? { cropId } : {}) }).unwrap();
      } else if (activeReport === "ANIMALS") {
        await loadAnimals({
          ...params,
          ...(species !== "all" ? { species } : {}),
          ...(subdivisionId !== "all" ? { subdivisionId } : {}),
          ...(animalId !== "all" ? { animalId } : {}),
        }).unwrap();
      } else {
        await loadResources({
          ...params,
          ...(resourceId !== "all" ? { resourceId } : {}),
          ...(movementType !== "all" ? { movementType } : {}),
        }).unwrap();
      }

      setFiltersOpen(false);
    } catch (e: any) {
      Alert.alert("Eroare", e?.data?.message ?? "Nu s-a putut genera raportul.");
    }
  }

  const cropLabel = cropOptions.find((o) => o.id === cropId)?.label ?? "Toate";
  const speciesLabel = species === "all" ? "Toate speciile" : ANIMAL_SPECIES_LABELS[species];
  const subdivisionLabel = subdivisionOptions.find((o) => o.id === subdivisionId)?.label ?? "Toate";
  const animalLabel = animalOptions.find((o) => o.id === animalId)?.label ?? "Toate";
  const movementLabel = movementType === "all" ? "Toate" : RESOURCE_MOVEMENT_LABELS[movementType];

  const currentReport =
    activeReport === "CROPS" ? cropsReport.data ?? null
    : activeReport === "ANIMALS" ? animalsReport.data ?? null
    : resourcesReport.data ?? null;

  const canExportExcel = Boolean(currentReport);
  const canExportPdf = Boolean(currentReport);

  function askIncludeRawData() {
    return new Promise<boolean | null>((resolve) => {
      Alert.alert(
        "Export PDF",
        "Vrei să incluzi și datele brute (raw data)?",
        [
          { text: "Fără raw data", onPress: () => resolve(false) },
          { text: "Da", onPress: () => resolve(true) },
          { text: "Anulează", style: "cancel", onPress: () => resolve(null) },
        ],
        { cancelable: true, onDismiss: () => resolve(null) },
      );
    });
  }

  function askRawDataAmount() {
    return new Promise<"first_200" | "all" | null>((resolve) => {
      Alert.alert(
        "Raw Data",
        "Cum vrei să incluzi înregistrările brute?",
        [
          { text: "Primele 200", onPress: () => resolve("first_200") },
          { text: "Toate", onPress: () => resolve("all") },
          { text: "Anulează", style: "cancel", onPress: () => resolve(null) },
        ],
        { cancelable: true, onDismiss: () => resolve(null) },
      );
    });
  }

  async function exportExcel() {
    if (!currentReport) {
      Alert.alert("Export Excel", "Generează mai întâi un raport.");
      return;
    }

    try {
      await exportReportToExcel({
        activeReport,
        currentReport,
        cropOptions,
        animalOptions,
        subdivisionOptions,
        resourceOptions,
        formatIsoDateLabel,
      });
    } catch (error: any) {
      Alert.alert(
        "Export Excel",
        error?.message ?? "Nu am putut exporta raportul în acest moment.",
      );
    }
  }

  async function exportPdf() {
    if (!currentReport) {
      Alert.alert("Export PDF", "Generează mai întâi un raport.");
      return;
    }

    try {
      const includeRawData = await askIncludeRawData();
      if (includeRawData === null) {
        return;
      }

      let rawDataMode: "none" | "first_200" | "all" = "none";
      if (includeRawData) {
        const selectedMode = await askRawDataAmount();
        if (!selectedMode) {
          return;
        }
        rawDataMode = selectedMode;
      }

      const chartImageUri = await reportViewShotRef.current?.capture?.();

      await exportReportToPdf({
        activeReport,
        currentReport,
        cropOptions,
        animalOptions,
        subdivisionOptions,
        resourceOptions,
        formatIsoDateLabel,
        chartImageUri,
        rawDataMode,
      });
    } catch (error: any) {
      Alert.alert(
        "Export PDF",
        error?.message ?? "Nu am putut exporta raportul în acest moment.",
      );
    }
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <View style={s.heroRow}>
            <View style={s.heroIcon}>
              <MaterialCommunityIcons name="chart-box" size={22} color={colors.sageDark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.heroTitle}>Rapoarte fermă</Text>
              <Text style={s.heroSub}>{farm?.name ?? "Alege tipul și generează"}</Text>
            </View>
          </View>
        </View>

        <View style={s.tabRow}>
          {REPORT_TYPE_OPTIONS.map((opt) => (
            <ReportTab
              key={opt.id}
              active={activeReport === opt.id}
              icon={REPORT_TYPE_ICONS[opt.id]}
              label={opt.label}
              onPress={() => setActiveReport(opt.id)}
            />
          ))}
        </View>

        <View style={s.filterCard}>
          <Pressable
            style={({ pressed }) => [s.filterHeader, pressed && s.filterHeaderPressed]}
            onPress={() => setFiltersOpen((current) => !current)}
          >
            <View style={s.filterHeaderLeft}>
              <Text style={s.filterCardTitle}>Filtre</Text>
              <Text style={s.filterCardHint}>
                {filtersOpen
                  ? "Ajustează perioada și criteriile raportului"
                  : "Filtrele sunt ascunse. Apasă pentru a le redeschide."}
              </Text>
            </View>
            <MaterialCommunityIcons
              name={filtersOpen ? "chevron-up" : "chevron-down"}
              size={20}
              color={colors.sageDark}
            />
          </Pressable>

          {filtersOpen ? (
            <View style={s.filterBody}>
              <View style={s.dateRow}>
                <DateField label="De la" value={fromDate} onChange={setFromDate} minYear={2020} maxYear={2100} />
                <DateField label="Până la" value={toDate} onChange={setToDate} minYear={2020} maxYear={2100} />
              </View>

              {activeReport === "CROPS" && (
                <SelectField
                  label="Cultură"
                  value={cropId}
                  options={cropOptions}
                  onChange={setCropId}
                  placeholder="Alege cultura"
                />
              )}

              {activeReport === "ANIMALS" && (
                <>
                  <SelectField
                    label="Specie"
                    value={species}
                    options={[
                      { id: "all", label: "Toate speciile" },
                      ...Object.entries(ANIMAL_SPECIES_LABELS).map(([id, label]) => ({ id, label })),
                    ]}
                    onChange={(v) => setSpecies(v as AnimalSpecies | "all")}
                    placeholder="Alege specia"
                  />
                  <SelectField
                    label="Subdiviziune"
                    value={subdivisionId}
                    options={subdivisionOptions}
                    onChange={setSubdivisionId}
                    placeholder="Alege subdiviziunea"
                  />
                  <SelectField
                    label="Animal"
                    value={animalId}
                    options={animalOptions}
                    onChange={setAnimalId}
                    placeholder="Alege animalul"
                  />
                </>
              )}

              {activeReport === "RESOURCES" && (
                <>
                  <SelectField
                    label="Resursă"
                    value={resourceId}
                    options={resourceOptions}
                    onChange={setResourceId}
                    placeholder="Alege resursa"
                  />
                  <SelectField
                    label="Tip mișcare"
                    value={movementType}
                    options={REPORT_MOVEMENT_OPTIONS}
                    onChange={(v) => setMovementType(v as ResourceMovementType | "all")}
                    placeholder="Alege tipul"
                  />
                </>
              )}

              <AppButton
                title={isLoading ? "Se generează..." : "Generează raport"}
                onPress={() => void generate()}
                disabled={isLoading}
              />
            </View>
          ) : null}
        </View>

        <ViewShot
          ref={reportViewShotRef}
          options={{
            format: "png",
            quality: 1,
            result: "tmpfile",
          }}
          style={{ width: "100%", backgroundColor: colors.warmWhite }}
        >
          {currentReport ? (
            activeReport === "CROPS" ? (
              <CropsReport
                report={currentReport as CropProductionReportResponse}
                cropLabel={cropLabel}
                showAllCropsDistribution={cropId === "all"}
                canExportPdf={canExportPdf}
                onExportPdf={() => void exportPdf()}
                canExportExcel={canExportExcel}
                onExportExcel={() => void exportExcel()}
              />
            ) : activeReport === "ANIMALS" ? (
              <AnimalsReport
                report={currentReport as AnimalProductionReportResponse}
                speciesLabel={speciesLabel}
                subdivisionLabel={subdivisionLabel}
                animalLabel={animalLabel}
                canExportPdf={canExportPdf}
                onExportPdf={() => void exportPdf()}
                canExportExcel={canExportExcel}
                onExportExcel={() => void exportExcel()}
              />
            ) : (
              <ResourcesReport
                report={currentReport as ResourceMovementReportResponse}
                movementLabel={movementLabel}
                canExportPdf={canExportPdf}
                onExportPdf={() => void exportPdf()}
                canExportExcel={canExportExcel}
                onExportExcel={() => void exportExcel()}
              />
            )
          ) : (
            <EmptyResult
              title="Niciun raport generat"
              subtitle="Alege filtrele de mai sus și apasă Generează raport."
            />
          )}
        </ViewShot>

        <BackLink onPress={() => navigation.goBack()} />
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 40,
    gap: 10,
  },
  hero: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
  },
  heroRow: { flexDirection: "row", gap: 12, alignItems: "center" },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    fontFamily: "Fraunces_300Light",
    fontSize: 22,
    color: colors.ink,
    lineHeight: 26,
  },
  heroSub: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
  },
  tabRow: { flexDirection: "row", gap: 6, flexWrap: "wrap" },
  filterCard: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  filterHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  filterHeaderPressed: {
    opacity: 0.92,
  },
  filterHeaderLeft: {
    flex: 1,
    gap: 2,
  },
  filterCardTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.ink,
  },
  filterCardHint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 11,
    color: colors.inkSoft,
    lineHeight: 16,
  },
  filterBody: {
    gap: 12,
  },
  dateRow: { gap: 12 },
});
