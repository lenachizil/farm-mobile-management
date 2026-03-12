import { MaterialCommunityIcons } from "@expo/vector-icons";

import type { AnimalSex, AnimalSpecies, AnimalStatus } from "./animalTypes";

export const ANIMAL_SPECIES_LABELS: Record<AnimalSpecies, string> = {
  BOVINE: "Bovine",
  PORCINE: "Porcine",
  OVINE: "Ovine",
  CAPRINE: "Caprine",
  EQUINE: "Cabaline",
  POULTRY: "Păsări",
  OTHER: "Altele",
};

export const ANIMAL_SEX_LABELS: Record<AnimalSex, string> = {
  MALE: "Mascul",
  FEMALE: "Femelă",
};

export const ANIMAL_SPECIES_ICONS: Record<
  AnimalSpecies,
  React.ComponentProps<typeof MaterialCommunityIcons>["name"]
> = {
  BOVINE: "cow",
  PORCINE: "pig",
  OVINE: "sheep",
  CAPRINE: "paw-outline",
  EQUINE: "horse",
  POULTRY: "food-drumstick-outline",
  OTHER: "paw-outline",
};

export function formatAnimalAge(
  birthDate: string,
  options?: { includeRemainingMonths?: boolean },
): string {
  const birth = new Date(birthDate);
  const now = new Date();
  const diffMs = now.getTime() - birth.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays < 30) {
    return `${diffDays} zile`;
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return `${diffMonths} luni`;
  }

  const years = Math.floor(diffMonths / 12);
  const months = diffMonths % 12;

  if (!options?.includeRemainingMonths || months === 0) {
    return `${years} ${years === 1 ? "an" : "ani"}`;
  }

  return `${years} ${years === 1 ? "an" : "ani"} ${months} luni`;
}

export const ANIMAL_FILTER_OPTIONS: Array<{
  value: "all" | AnimalSpecies;
  label: string;
}> = [
  { value: "all", label: "Toate" },
  { value: "BOVINE", label: ANIMAL_SPECIES_LABELS.BOVINE },
  { value: "PORCINE", label: ANIMAL_SPECIES_LABELS.PORCINE },
  { value: "OVINE", label: ANIMAL_SPECIES_LABELS.OVINE },
  { value: "CAPRINE", label: ANIMAL_SPECIES_LABELS.CAPRINE },
  { value: "EQUINE", label: ANIMAL_SPECIES_LABELS.EQUINE },
  { value: "POULTRY", label: ANIMAL_SPECIES_LABELS.POULTRY },
  { value: "OTHER", label: ANIMAL_SPECIES_LABELS.OTHER },
];

// Date helpers
export function formatDateToIso(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDate(value: string): Date | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date;
}

// Form options for animal species and sex
export const ANIMAL_SPECIES_OPTIONS: Array<{ id: AnimalSpecies; label: string }> = [
  { id: "BOVINE", label: ANIMAL_SPECIES_LABELS.BOVINE },
  { id: "PORCINE", label: ANIMAL_SPECIES_LABELS.PORCINE },
  { id: "OVINE", label: ANIMAL_SPECIES_LABELS.OVINE },
  { id: "CAPRINE", label: ANIMAL_SPECIES_LABELS.CAPRINE },
  { id: "EQUINE", label: ANIMAL_SPECIES_LABELS.EQUINE },
  { id: "POULTRY", label: ANIMAL_SPECIES_LABELS.POULTRY },
  { id: "OTHER", label: ANIMAL_SPECIES_LABELS.OTHER },
];

export const ANIMAL_SEX_OPTIONS: Array<{ id: AnimalSex; label: string }> = [
  { id: "FEMALE", label: ANIMAL_SEX_LABELS.FEMALE },
  { id: "MALE", label: ANIMAL_SEX_LABELS.MALE },
];

// Animal status options and labels
export const ANIMAL_STATUS_LABELS: Record<Exclude<AnimalStatus, "ARCHIVED">, string> = {
  ACTIVE: "Activ",
  SOLD: "Vândut",
  DECEASED: "Decedat",
};

export const ANIMAL_STATUS_OPTIONS: Array<{ id: Exclude<AnimalStatus, "ARCHIVED">; label: string }> = [
  { id: "ACTIVE", label: ANIMAL_STATUS_LABELS.ACTIVE },
  { id: "SOLD", label: ANIMAL_STATUS_LABELS.SOLD },
  { id: "DECEASED", label: ANIMAL_STATUS_LABELS.DECEASED },
];