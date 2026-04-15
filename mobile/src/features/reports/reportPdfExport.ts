import { readAsStringAsync, EncodingType } from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { ANIMAL_SPECIES_LABELS } from "../animals/animalDisplay";
import {
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_MOVEMENT_LABELS,
} from "../resources/resourceDisplay";
import { ANIMAL_PRODUCTION_LABELS } from "./reportDisplay";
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

type ExportReportPdfParams = {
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
  chartImageUri?: string | null;
  rawDataMode?: "none" | "first_200" | "all";
};

type ReportPdfData = {
  title: string;
  periodLabel: string;
  filters: Array<[string, string]>;
  totalsRows: Array<Array<string | number>>;
  rawHeaders: string[];
  rawRows: Array<Array<string | number>>;
};

function escapeHtml(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildTable(headers: string[], rows: Array<Array<string | number>>) {
  const headerHtml = headers
    .map((header) => `<th>${escapeHtml(header)}</th>`)
    .join("");

  const bodyHtml = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("");

  return `
    <table>
      <thead><tr>${headerHtml}</tr></thead>
      <tbody>${bodyHtml}</tbody>
    </table>
  `;
}

function paginateRows(
  rows: Array<Array<string | number>>,
  pageSize: number,
) {
  const pages: Array<Array<Array<string | number>>> = [];
  for (let i = 0; i < rows.length; i += pageSize) {
    pages.push(rows.slice(i, i + pageSize));
  }
  return pages;
}

async function imageUriToDataUrl(imageUri?: string | null) {
  if (!imageUri) {
    return null;
  }

  try {
    const base64 = await readAsStringAsync(imageUri, { encoding: EncodingType.Base64 });
    const lowerUri = imageUri.toLowerCase();
    const mimeType = lowerUri.endsWith(".jpg") || lowerUri.endsWith(".jpeg")
      ? "image/jpeg"
      : "image/png";
    return `data:${mimeType};base64,${base64}`;
  } catch {
    return null;
  }
}

function buildPdfData({
  activeReport,
  currentReport,
  cropOptions,
  animalOptions,
  subdivisionOptions,
  resourceOptions,
  formatIsoDateLabel,
}: Omit<ExportReportPdfParams, "chartImageUri">): ReportPdfData {
  if (activeReport === "CROPS") {
    const report = currentReport as CropProductionReportResponse;
    const cropFilterLabel = report.filters.cropId
      ? cropOptions.find((option) => option.id === report.filters.cropId)?.label ?? report.filters.cropId
      : "Toate culturile";

    return {
      title: "Raport culturi",
      periodLabel: `${formatIsoDateLabel(report.period.from)} - ${formatIsoDateLabel(report.period.to)}`,
      filters: [["Filtru cultură", cropFilterLabel]],
      totalsRows: [
        ["Total înregistrări", report.totals.totalEntries],
        ...report.totalsByUnit.map((item) => [
          `Total ${item.unit}`,
          `${item.totalQuantity} (${item.totalEntries} înregistrări)`,
        ]),
      ],
      rawHeaders: [
        "Data recoltare",
        "Cultură",
        "Varietate",
        "Subdiviziune",
        "Cantitate",
        "Unitate",
        "Notițe",
      ],
      rawRows: report.rawEntries.map((entry) => [
        formatIsoDateLabel(entry.harvestDate),
        entry.crop.name,
        entry.crop.variety ?? "",
        entry.crop.subdivision?.name ?? "",
        entry.quantity,
        entry.crop.unit,
        entry.notes ?? "",
      ]),
    };
  }

  if (activeReport === "ANIMALS") {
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

    return {
      title: "Raport animale",
      periodLabel: `${formatIsoDateLabel(report.period.from)} - ${formatIsoDateLabel(report.period.to)}`,
      filters: [
        ["Filtru specie", speciesFilterLabel],
        ["Filtru subdiviziune", subdivisionFilterLabel],
        ["Filtru animal", animalFilterLabel],
      ],
      totalsRows: [
        ["Total înregistrări", report.items.length],
        ...report.totalsByMetric.map((item) => [
          `${ANIMAL_PRODUCTION_LABELS[item.metricType]} (${item.unit})`,
          item.totalQuantity,
        ]),
      ],
      rawHeaders: [
        "Data eveniment",
        "Cod animal",
        "Nume animal",
        "Specie",
        "Subdiviziune",
        "Tip producție",
        "Cantitate",
        "Unitate",
        "Notițe",
      ],
      rawRows: report.rawEntries.map((entry) => [
        formatIsoDateLabel(entry.eventDate),
        entry.animal.code,
        entry.animal.name ?? "",
        ANIMAL_SPECIES_LABELS[entry.animal.species],
        entry.animal.subdivision?.name ?? "",
        ANIMAL_PRODUCTION_LABELS[entry.metricType],
        entry.quantity,
        entry.unit,
        entry.notes ?? "",
      ]),
    };
  }

  const report = currentReport as ResourceMovementReportResponse;
  const resourceFilterLabel = report.filters.resourceId
    ? resourceOptions.find((option) => option.id === report.filters.resourceId)
        ?.label ?? report.filters.resourceId
    : "Toate resursele";
  const movementTypeFilterLabel = report.filters.movementType
    ? RESOURCE_MOVEMENT_LABELS[report.filters.movementType]
    : "Toate tipurile";

  return {
    title: "Raport resurse",
    periodLabel: `${formatIsoDateLabel(report.period.from)} - ${formatIsoDateLabel(report.period.to)}`,
    filters: [
      ["Filtru resursă", resourceFilterLabel],
      ["Filtru tip mișcare", movementTypeFilterLabel],
    ],
    totalsRows: [
      ["Total înregistrări", report.totals.totalEntries],
      ...report.totalsByUnit.map((item) => [
        `Total ${item.unit}`,
        `${item.totalQuantity} (${item.totalEntries} înregistrări)`,
      ]),
      ...report.totalsByType.flatMap((movement) =>
        movement.totalsByUnit.map((unit) => [
          `${RESOURCE_MOVEMENT_LABELS[movement.type]} (${unit.unit})`,
          `${unit.totalQuantity} (${unit.totalEntries} înregistrări)`,
        ]),
      ),
    ],
    rawHeaders: [
      "Data",
      "Resursă",
      "Categorie",
      "Subdiviziune",
      "Tip mișcare",
      "Cantitate",
      "Unitate",
      "Motiv",
      "Notițe",
    ],
    rawRows: report.rawEntries.map((entry) => [
      formatIsoDateLabel(entry.createdAt),
      entry.resource.name,
      RESOURCE_CATEGORY_LABELS[entry.resource.category],
      entry.resource.subdivision?.name ?? "",
      RESOURCE_MOVEMENT_LABELS[entry.type],
      entry.quantity,
      entry.resource.unit,
      entry.reason ?? "",
      entry.notes ?? "",
    ]),
  };
}

export async function exportReportToPdf(params: ExportReportPdfParams) {
  const data = buildPdfData(params);
  const chartDataUrl = await imageUriToDataUrl(params.chartImageUri);
  const rawDataMode = params.rawDataMode ?? "first_200";
  const rawRowsSelected =
    rawDataMode === "none"
      ? []
      : rawDataMode === "all"
        ? data.rawRows
        : data.rawRows.slice(0, 200);
  const rawPages = paginateRows(rawRowsSelected, 40);

  const filtersHtml = data.filters
    .map(([label, value]) => `<div class="meta-row"><span>${escapeHtml(label)}:</span> ${escapeHtml(value)}</div>`)
    .join("");

  const rawDataTitle =
    rawDataMode === "all"
      ? `Date brute - toate înregistrările (${rawRowsSelected.length})`
      : rawDataMode === "first_200"
        ? `Date brute - primele ${rawRowsSelected.length} din ${data.rawRows.length}`
        : "Date brute - neincluse";

  const rawDataHtml =
    rawDataMode === "none"
      ? ""
      : rawPages
          .map(
            (pageRows, index) => `
              <div class="card raw-card ${index > 0 ? "raw-page-break" : ""}">
                <h2>${escapeHtml(rawDataTitle)}</h2>
                <div class="muted">Pagina ${index + 1} din ${rawPages.length}</div>
                ${buildTable(data.rawHeaders, pageRows)}
              </div>
            `,
          )
          .join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1f2b25; padding: 20px; }
  h1 { margin: 0 0 6px; font-size: 22px; }
  h2 { margin: 20px 0 8px; font-size: 16px; }
  .sub { color: #4f5d55; margin-bottom: 8px; }
  .meta-row { margin: 2px 0; font-size: 12px; }
  .card { border: 1px solid #d6ddd8; border-radius: 10px; padding: 12px; margin-top: 12px; }
  .chart-card { page-break-inside: avoid; break-inside: avoid-page; page-break-after: always; background: #ffffff; }
  table { width: 100%; border-collapse: collapse; font-size: 10px; }
  th, td { border: 1px solid #d6ddd8; padding: 6px; text-align: left; vertical-align: top; }
  th { background: #f3f6f4; }
  .muted { color: #5f6d66; font-size: 11px; }
  img.chart-image {
    display: block;
    width: 92%;
    margin: 0 auto;
    max-height: 620px;
    object-fit: contain;
    border: 1px solid #d6ddd8;
    border-radius: 10px;
    background: #ffffff;
    page-break-inside: avoid;
    break-inside: avoid-page;
  }
  .raw-card { page-break-inside: avoid; break-inside: avoid-page; }
  .raw-page-break { page-break-before: always; }
</style>
</head>
<body>
  <h1>${escapeHtml(data.title)}</h1>
  <div class="sub">Perioadă: ${escapeHtml(data.periodLabel)}</div>
  ${filtersHtml}

  ${chartDataUrl ? `
    <div class="card chart-card">
      <img class="chart-image" src="${chartDataUrl}" />
    </div>
  ` : ""}

  <div class="card">
    <h2>Rezumat</h2>
    ${buildTable(["Indicator", "Valoare"], data.totalsRows)}
  </div>

  ${rawDataHtml}
</body>
</html>
`;

  const printResult = await Print.printToFileAsync({ html, base64: false });
  const canShare = await Sharing.isAvailableAsync();

  if (canShare) {
    await Sharing.shareAsync(printResult.uri, {
      mimeType: "application/pdf",
      dialogTitle: "Export PDF",
      UTI: "com.adobe.pdf",
    });
    return;
  }

  throw new Error(`Fișierul PDF a fost generat la: ${printResult.uri}`);
}
