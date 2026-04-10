import { MaterialCommunityIcons } from "@expo/vector-icons";

import type { AnimalLogType } from "./animalTypes";

export const ANIMAL_LOG_TYPE_LABELS: Record<AnimalLogType, string> = {
  MEDICATION: "Medicație",
  PROCEDURE: "Procedură",
  VACCINATION: "Vaccinare",
  CHECKUP: "Control",
  NOTE: "Notiță",
};

export const ANIMAL_LOG_TYPE_ICONS: Record<
  AnimalLogType,
  React.ComponentProps<typeof MaterialCommunityIcons>["name"]
> = {
  MEDICATION: "pill",
  PROCEDURE: "medical-bag",
  VACCINATION: "needle",
  CHECKUP: "clipboard-check-outline",
  NOTE: "text-box-outline",
};

export const ANIMAL_LOG_FILTER_OPTIONS: Array<{
  label: string;
  value?: AnimalLogType;
}> = [
  { label: "Toate" },
  { label: "Vaccinări", value: "VACCINATION" },
  { label: "Medicație", value: "MEDICATION" },
  { label: "Proceduri", value: "PROCEDURE" },
  { label: "Controale", value: "CHECKUP" },
  { label: "Notițe", value: "NOTE" },
];

export const ANIMAL_LOG_TYPE_OPTIONS: Array<{
  id: AnimalLogType;
  label: string;
}> = [
  { id: "VACCINATION", label: ANIMAL_LOG_TYPE_LABELS.VACCINATION },
  { id: "MEDICATION", label: ANIMAL_LOG_TYPE_LABELS.MEDICATION },
  { id: "PROCEDURE", label: ANIMAL_LOG_TYPE_LABELS.PROCEDURE },
  { id: "CHECKUP", label: ANIMAL_LOG_TYPE_LABELS.CHECKUP },
  { id: "NOTE", label: ANIMAL_LOG_TYPE_LABELS.NOTE },
];

export function formatAnimalLogDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("ro-RO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}