import {
  cacheDirectory,
  documentDirectory,
  writeAsStringAsync,
  EncodingType,
} from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";

import { ANIMAL_SPECIES_LABELS } from "../animals/animalDisplay";
import {
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_MOVEMENT_LABELS,
} from "../resources/resourceDisplay";
import {
  ANIMAL_PRODUCTION_LABELS,
} from "./reportDisplay";
import type {
  AnimalProductionReportResponse,
  CropProductionReportResponse,
  ReportType,
  ResourceMovementReportResponse,
} from "./reportTypes";

type IdLabelOption = {
  id: string;
  label: string;
};

type ExportReportParams = {
  activeReport: ReportType;
  currentReport:
    | CropProductionReportResponse
    | AnimalProductionReportResponse
    | ResourceMovementReportResponse;
  cropOptions: IdLabelOption[];
  animalOptions: IdLabelOption[];
  subdivisionOptions: IdLabelOption[];
  resourceOptions: IdLabelOption[];
  formatIsoDateLabel: (value: string) => string;
};

export async function exportReportToExcel({
  activeReport,
  currentReport,
  cropOptions,
  animalOptions,
  subdivisionOptions,
  resourceOptions,
  formatIsoDateLabel,
}: ExportReportParams) {
  let summaryRows: Array<Array<string | number>> = [];
  let rawHeaders: string[] = [];
  let rawRows: Array<Array<string | number>> = [];
  let fileSuffix = "raport";

  if (activeReport === "CROPS") {
    const report = currentReport as CropProductionReportResponse;
    const cropFilterLabel = report.filters.cropId
      ? cropOptions.find((option) => option.id === report.filters.cropId)?.label ?? report.filters.cropId
      : "Toate culturile";

    summaryRows = [
      ["Raport", "Culturi"],
      ["Perioadă", `${formatIsoDateLabel(report.period.from)} - ${formatIsoDateLabel(report.period.to)}`],
      ["Filtru cultură", cropFilterLabel],
      ["Total înregistrări", report.totals.totalEntries],
      [],
      ["Totaluri pe unități"],
      ["Unitate", "Cantitate totală", "Înregistrări"],
      ...report.totalsByUnit.map((item) => [item.unit, item.totalQuantity, item.totalEntries]),
    ];

    rawHeaders = [
      "Data recoltare",
      "Cultură",
      "Varietate",
      "Subdiviziune",
      "Cantitate",
      "Unitate",
      "Notițe",
    ];

    rawRows = report.rawEntries.map((entry) => [
      formatIsoDateLabel(entry.harvestDate),
      entry.crop.name,
      entry.crop.variety ?? "",
      entry.crop.subdivision?.name ?? "",
      entry.quantity,
      entry.crop.unit,
      entry.notes ?? "",
    ]);

    fileSuffix = "culturi";
  } else if (activeReport === "ANIMALS") {
    const report = currentReport as AnimalProductionReportResponse;
    const speciesFilterLabel = report.filters.species
      ? ANIMAL_SPECIES_LABELS[report.filters.species]
      : "Toate speciile";
    const subdivisionFilterLabel = report.filters.subdivisionId
      ? subdivisionOptions.find((option) => option.id === report.filters.subdivisionId)
          ?.label ?? report.filters.subdivisionId
      : "Toate subdiviziunile";
    const animalFilterLabel = report.filters.animalId
      ? animalOptions.find((option) => option.id === report.filters.animalId)
          ?.label ?? report.filters.animalId
      : "Toate animalele";

    const totalsByUnitMap = new Map<
      string,
      { unit: string; totalQuantity: number; totalEntries: number }
    >();
    for (const item of report.items) {
      const unit = item.unit ?? "fără unitate";
      const current = totalsByUnitMap.get(unit);
      if (!current) {
        totalsByUnitMap.set(unit, {
          unit,
          totalQuantity: item.totalQuantity,
          totalEntries: item.entriesCount,
        });
        continue;
      }
      current.totalQuantity += item.totalQuantity;
      current.totalEntries += item.entriesCount;
    }

    summaryRows = [
      ["Raport", "Animale"],
      ["Perioadă", `${formatIsoDateLabel(report.period.from)} - ${formatIsoDateLabel(report.period.to)}`],
      ["Filtru specie", speciesFilterLabel],
      ["Filtru subdiviziune", subdivisionFilterLabel],
      ["Filtru animal", animalFilterLabel],
      ["Total înregistrări", report.items.length],
      [],
      ["Totaluri pe unități"],
      ["Unitate", "Cantitate totală", "Înregistrări"],
      ...Array.from(totalsByUnitMap.values()).map((item) => [item.unit, item.totalQuantity, item.totalEntries]),
      [],
      ["Totaluri pe categorii"],
      ["Categorie", "Unitate", "Cantitate totală"],
      ...report.totalsByMetric.map((item) => [
        ANIMAL_PRODUCTION_LABELS[item.metricType],
        item.unit,
        item.totalQuantity,
      ]),
    ];

    rawHeaders = [
      "Data eveniment",
      "Cod animal",
      "Nume animal",
      "Specie",
      "Subdiviziune",
      "Tip producție",
      "Cantitate",
      "Unitate",
      "Notițe",
    ];

    rawRows = report.rawEntries.map((entry) => [
      formatIsoDateLabel(entry.eventDate),
      entry.animal.code,
      entry.animal.name ?? "",
      ANIMAL_SPECIES_LABELS[entry.animal.species],
      entry.animal.subdivision?.name ?? "",
      ANIMAL_PRODUCTION_LABELS[entry.metricType],
      entry.quantity,
      entry.unit,
      entry.notes ?? "",
    ]);

    fileSuffix = "animale";
  } else {
    const report = currentReport as ResourceMovementReportResponse;
    const resourceFilterLabel = report.filters.resourceId
      ? resourceOptions.find((option) => option.id === report.filters.resourceId)
          ?.label ?? report.filters.resourceId
      : "Toate resursele";
    const movementTypeFilterLabel = report.filters.movementType
      ? RESOURCE_MOVEMENT_LABELS[report.filters.movementType]
      : "Toate tipurile";

    summaryRows = [
      ["Raport", "Resurse"],
      ["Perioadă", `${formatIsoDateLabel(report.period.from)} - ${formatIsoDateLabel(report.period.to)}`],
      ["Filtru resursă", resourceFilterLabel],
      ["Filtru tip mișcare", movementTypeFilterLabel],
      ["Total înregistrări", report.totals.totalEntries],
      [],
      ["Totaluri pe unități"],
      ["Unitate", "Cantitate totală", "Înregistrări"],
      ...report.totalsByUnit.map((item) => [item.unit, item.totalQuantity, item.totalEntries]),
      [],
      ["Totaluri pe tipuri de mișcare"],
      ["Tip", "Unitate", "Cantitate totală", "Înregistrări"],
      ...report.totalsByType.flatMap((movement) =>
        movement.totalsByUnit.map((unit) => [
          RESOURCE_MOVEMENT_LABELS[movement.type],
          unit.unit,
          unit.totalQuantity,
          unit.totalEntries,
        ]),
      ),
    ];

    rawHeaders = [
      "Data",
      "Resursă",
      "Categorie",
      "Subdiviziune",
      "Tip mișcare",
      "Cantitate",
      "Unitate",
      "Motiv",
      "Notițe",
    ];

    rawRows = report.rawEntries.map((entry) => [
      formatIsoDateLabel(entry.createdAt),
      entry.resource.name,
      RESOURCE_CATEGORY_LABELS[entry.resource.category],
      entry.resource.subdivision?.name ?? "",
      RESOURCE_MOVEMENT_LABELS[entry.type],
      entry.quantity,
      entry.resource.unit,
      entry.reason ?? "",
      entry.notes ?? "",
    ]);

    fileSuffix = "resurse";
  }

  const workbook = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
  const rawSheet = XLSX.utils.aoa_to_sheet([rawHeaders, ...rawRows]);

  XLSX.utils.book_append_sheet(workbook, summarySheet, "Rezumat");
  XLSX.utils.book_append_sheet(workbook, rawSheet, "Înregistrări");

  const workbookBase64 = XLSX.write(workbook, {
    type: "base64",
    bookType: "xlsx",
  });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const baseDir = cacheDirectory ?? documentDirectory;

  if (!baseDir) {
    throw new Error("Nu am putut determina directorul local pentru export.");
  }

  const fileUri = `${baseDir}raport_${fileSuffix}_${stamp}.xlsx`;
  await writeAsStringAsync(fileUri, workbookBase64, {
    encoding: EncodingType.Base64,
  });

  const canShareFile = await Sharing.isAvailableAsync();
  if (canShareFile) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      dialogTitle: "Export Excel",
      UTI: "org.openxmlformats.spreadsheetml.sheet",
    });
    return;
  }

  throw new Error(`Fișierul a fost generat la: ${fileUri}`);
}
