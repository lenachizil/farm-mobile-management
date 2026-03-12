export function extractErrorMessage(
  error: any,
  defaultMessage: string = "A intervenit o eroare."
): string {
  if (error?.data?.message) {
    if (Array.isArray(error.data.message)) {
      return error.data.message.join("\n");
    } else {
      return error.data.message;
    }
  }

  return defaultMessage;
}

export function parseNumericValue(rawValue: string): number | undefined {
  const value = rawValue.replace(",", ".").trim();
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function canSubmitAnimalForm(fields: {
  code: string;
  species: any;
  breed: string;
  sex: any;
  birthDate: any;
  subdivisionId: any;
  hasSubdivisions: boolean;
  isLoading: boolean;
}): boolean {
  return (
    fields.code.trim().length > 0 &&
    fields.species !== null &&
    fields.breed.trim().length > 0 &&
    fields.sex !== null &&
    fields.birthDate !== null &&
    fields.subdivisionId !== null &&
    fields.hasSubdivisions &&
    !fields.isLoading
  );
}

export function canSubmitAnimalLogForm(fields: {
  type: any;
  title: string;
  eventDate: any;
  numericValue: any;
  isLoading: boolean;
}): boolean {
  return (
    fields.type !== null &&
    fields.title.trim().length > 0 &&
    fields.eventDate !== null &&
    fields.numericValue !== null &&
    !fields.isLoading
  );
}