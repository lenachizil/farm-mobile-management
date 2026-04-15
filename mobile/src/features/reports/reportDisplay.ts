import type { AnimalProductionType } from "../animals/animalTypes";
import type { ResourceMovementType } from "../resources/resourceTypes";
import type { ReportType } from "./reportTypes";

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  CROPS: "Culturi",
  ANIMALS: "Animale",
  RESOURCES: "Resurse",
};

export const REPORT_TYPE_ICONS: Record<ReportType, string> = {
  CROPS: "sprout",
  ANIMALS: "cow",
  RESOURCES: "package-variant",
};

export const REPORT_TYPE_OPTIONS: Array<{ id: ReportType; label: string }> = [
  { id: "CROPS", label: REPORT_TYPE_LABELS.CROPS },
  { id: "ANIMALS", label: REPORT_TYPE_LABELS.ANIMALS },
  { id: "RESOURCES", label: REPORT_TYPE_LABELS.RESOURCES },
];

export const ANIMAL_PRODUCTION_LABELS: Record<AnimalProductionType, string> = {
  MILK: "Lapte",
  EGGS: "Ouă",
  WOOL: "Lână",
  MEAT: "Carne",
  OTHER: "Altele",
};

export const ANIMAL_PRODUCTION_OPTIONS: Array<{
  id: "all" | AnimalProductionType;
  label: string;
}> = [
  { id: "all", label: "Toate" },
  { id: "MILK", label: ANIMAL_PRODUCTION_LABELS.MILK },
  { id: "EGGS", label: ANIMAL_PRODUCTION_LABELS.EGGS },
  { id: "WOOL", label: ANIMAL_PRODUCTION_LABELS.WOOL },
  { id: "MEAT", label: ANIMAL_PRODUCTION_LABELS.MEAT },
  { id: "OTHER", label: ANIMAL_PRODUCTION_LABELS.OTHER },
];

export const REPORT_MOVEMENT_OPTIONS: Array<{
  id: "all" | ResourceMovementType;
  label: string;
}> = [
  { id: "all", label: "Toate" },
  { id: "IN", label: "Intrări" },
  { id: "OUT", label: "Consum" },
  { id: "ADJUSTMENT", label: "Ajustări" },
];

export function formatReportQuantity(value: number) {
  const fixed = value.toFixed(2);
  return fixed.replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
}

export function formatReportRange(from: string, to: string) {
  const fromDate = new Date(from);
  const toDate = new Date(to);

  const fromLabel = fromDate.toLocaleDateString("ro-RO");
  const toLabel = toDate.toLocaleDateString("ro-RO");

  return `${fromLabel} - ${toLabel}`;
}
