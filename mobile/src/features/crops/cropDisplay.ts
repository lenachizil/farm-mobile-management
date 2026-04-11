import type { CropLogType, CropStatus } from "./cropTypes";

export const CROP_STATUS_LABEL: Record<CropStatus, string> = {
  ACTIVE: "Activă",
  HARVESTED: "Recoltată",
  FAILED: "Compromisă",
  ARCHIVED: "Arhivată",
};

export const CROP_LOG_TYPE_LABEL: Record<CropLogType, string> = {
  PLANTING: "Plantare",
  IRRIGATION: "Irigare",
  FERTILIZATION: "Fertilizare",
  SPRAYING: "Stropire",
  INSPECTION: "Inspecție",
  HARVEST_NOTE: "Notă recoltă",
  NOTE: "Notă",
  OTHER: "Altul",
};

export const CROP_LOG_TYPE_ICONS: Record<CropLogType, string> = {
  PLANTING: "sprout",
  IRRIGATION: "water-outline",
  FERTILIZATION: "leaf",
  SPRAYING: "spray-bottle",
  INSPECTION: "clipboard-check-outline",
  HARVEST_NOTE: "basket-fill",
  NOTE: "text-box-outline",
  OTHER: "tag-outline",
};

export const CROP_STATUS_OPTIONS = Object.entries(CROP_STATUS_LABEL).map(
  ([value, label]) => ({
    value: value as CropStatus,
    label,
  }),
);

export const CROP_LOG_TYPE_OPTIONS = Object.entries(CROP_LOG_TYPE_LABEL).map(
  ([value, label]) => ({
    value: value as CropLogType,
    label,
  }),
);

export const CROP_LOG_FILTER_OPTIONS: Array<{
  label: string;
  value?: CropLogType;
}> = [
  { label: "Toate" },
  { label: CROP_LOG_TYPE_LABEL.PLANTING, value: "PLANTING" },
  { label: CROP_LOG_TYPE_LABEL.IRRIGATION, value: "IRRIGATION" },
  { label: CROP_LOG_TYPE_LABEL.FERTILIZATION, value: "FERTILIZATION" },
  { label: CROP_LOG_TYPE_LABEL.SPRAYING, value: "SPRAYING" },
  { label: CROP_LOG_TYPE_LABEL.INSPECTION, value: "INSPECTION" },
  { label: CROP_LOG_TYPE_LABEL.HARVEST_NOTE, value: "HARVEST_NOTE" },
  { label: CROP_LOG_TYPE_LABEL.NOTE, value: "NOTE" },
  { label: CROP_LOG_TYPE_LABEL.OTHER, value: "OTHER" },
];

export function formatDate(value?: string | null): string {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("ro-RO");
}

export function formatDateToIso(value: Date): string {
  const yyyy = value.getFullYear();
  const mm = String(value.getMonth() + 1).padStart(2, "0");
  const dd = String(value.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function parseDate(value?: string | null): Date | null {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date;
}