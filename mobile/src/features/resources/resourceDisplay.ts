import type {
  QueryResourcesParams,
  ResourceCategory,
  ResourceMovementType,
  ResourceResponse,
} from "./resourceTypes";

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  FERTILIZER: "Fertilizatori",
  VITAMIN: "Vitamine",
  FEED: "Furaje",
  SEED: "Semințe",
  PESTICIDE: "Pesticide",
  FUEL: "Combustibil",
  MEDICINE: "Medicamente",
  OTHER: "Altele",
};

export const RESOURCE_CATEGORY_ICONS: Record<ResourceCategory, string> = {
  FERTILIZER: "leaf",
  VITAMIN: "pill",
  FEED: "food-apple",
  SEED: "seed",
  PESTICIDE: "spray",
  FUEL: "fuel",
  MEDICINE: "medical-bag",
  OTHER: "cube-outline",
};

export const RESOURCE_FILTER_OPTIONS: {
  label: string;
  value: QueryResourcesParams["category"] | "all";
}[] = [
  { label: "Toate", value: "all" },
  { label: "Furaje", value: "FEED" },
  { label: "Medicamente", value: "MEDICINE" },
  { label: "Vitamine", value: "VITAMIN" },
  { label: "Semințe", value: "SEED" },
  { label: "Fertilizatori", value: "FERTILIZER" },
  { label: "Pesticide", value: "PESTICIDE" },
  { label: "Combustibil", value: "FUEL" },
  { label: "Altele", value: "OTHER" },
];

export const RESOURCE_MOVEMENT_LABELS: Record<ResourceMovementType, string> = {
  IN: "Intrare",
  OUT: "Consum",
  ADJUSTMENT: "Ajustare",
};

export const RESOURCE_MOVEMENT_ICONS: Record<ResourceMovementType, string> = {
  IN: "arrow-bottom-left",
  OUT: "arrow-top-right",
  ADJUSTMENT: "tune",
};

export const RESOURCE_MOVEMENT_ICON_COLORS: Record<ResourceMovementType, string> = {
  IN: "#5E8E63",
  OUT: "#C35A56",
  ADJUSTMENT: "#B0823A",
};

export function formatStock(quantity: number) {
  const isInt = Number.isInteger(quantity);
  if (isInt) return String(quantity);
  return quantity.toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
}

export function getStockLevel(resource: ResourceResponse): "danger" | "warning" | "good" {
  if (resource.minimumStock <= 0) {
    return "good";
  }

  const ratio = resource.currentStock / resource.minimumStock;

  if (ratio <= 1) return "danger";
  if (ratio <= 1.5) return "warning";
  return "good";
}

export function getStockProgressPercent(resource: ResourceResponse) {
  if (resource.minimumStock <= 0) return 100;

  const percent = (resource.currentStock / resource.minimumStock) * 100;
  return Math.max(0, Math.min(percent, 100));
}
