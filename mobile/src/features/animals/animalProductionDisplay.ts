import { MaterialCommunityIcons } from "@expo/vector-icons";

import type { AnimalProductionType } from "./animalTypes";

export const ANIMAL_PRODUCTION_TYPE_LABELS: Record<AnimalProductionType, string> = {
  MILK: "Lapte",
  EGGS: "Ouă",
  WOOL: "Lână",
  MEAT: "Carne",
  OTHER: "Alt tip",
};

export const ANIMAL_PRODUCTION_TYPE_ICONS: Record<
  AnimalProductionType,
  React.ComponentProps<typeof MaterialCommunityIcons>["name"]
> = {
  MILK: "cup-water",
  EGGS: "egg-outline",
  WOOL: "sheep",
  MEAT: "food-steak",
  OTHER: "tag-outline",
};

export const ANIMAL_PRODUCTION_TYPE_OPTIONS: Array<{
  id: AnimalProductionType;
  label: string;
}> = [
  { id: "MILK", label: ANIMAL_PRODUCTION_TYPE_LABELS.MILK },
  { id: "EGGS", label: ANIMAL_PRODUCTION_TYPE_LABELS.EGGS },
  { id: "WOOL", label: ANIMAL_PRODUCTION_TYPE_LABELS.WOOL },
  { id: "MEAT", label: ANIMAL_PRODUCTION_TYPE_LABELS.MEAT },
  { id: "OTHER", label: ANIMAL_PRODUCTION_TYPE_LABELS.OTHER },
];

export const ANIMAL_PRODUCTION_FILTER_OPTIONS: Array<{
  label: string;
  value?: AnimalProductionType;
}> = [
  { label: "Toate" },
  { label: ANIMAL_PRODUCTION_TYPE_LABELS.MILK, value: "MILK" },
  { label: ANIMAL_PRODUCTION_TYPE_LABELS.EGGS, value: "EGGS" },
  { label: ANIMAL_PRODUCTION_TYPE_LABELS.WOOL, value: "WOOL" },
  { label: ANIMAL_PRODUCTION_TYPE_LABELS.MEAT, value: "MEAT" },
  { label: ANIMAL_PRODUCTION_TYPE_LABELS.OTHER, value: "OTHER" },
];

export function getAnimalProductionUnit(metricType: AnimalProductionType) {
  if (metricType === "MILK") return "l";
  if (metricType === "EGGS") return "pcs";
  if (metricType === "WOOL" || metricType === "MEAT") return "kg";
  return "";
}

export function isFixedAnimalProductionUnit(metricType: AnimalProductionType) {
  return metricType !== "OTHER";
}

export function formatAnimalProductionDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("ro-RO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
