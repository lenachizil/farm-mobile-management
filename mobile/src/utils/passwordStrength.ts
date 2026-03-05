export type Strength = "Slabă" | "Medie" | "Bună" | "Foarte bună";

export function getPasswordHints(pw: string) {
  return {
    minLen: pw.length >= 8,
    hasUpper: /[A-Z]/.test(pw),
    hasDigit: /\d/.test(pw),
    hasSpecial: /[^A-Za-z0-9]/.test(pw),
  };
}

export function getPasswordStrength(pw: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: Strength;
} {
  if (!pw) return { score: 0, label: "Slabă" };

  const { minLen, hasUpper, hasDigit, hasSpecial } = getPasswordHints(pw);

  let score = 0;
  if (minLen) score++;
  if (hasUpper) score++;
  if (hasDigit) score++;
  if (hasSpecial) score++;

  const clamped = Math.min(4, Math.max(0, score)) as 0 | 1 | 2 | 3 | 4;

  const label: Strength =
    clamped <= 1
      ? "Slabă"
      : clamped === 2
        ? "Medie"
        : clamped === 3
          ? "Bună"
          : "Foarte bună";

  return { score: clamped, label };
}

export const STRENGTH_COLOR: Record<Strength, string> = {
  Slabă: "#D9534F",
  Medie: "#D7A53D",
  Bună: "#4C7A5B",
  "Foarte bună": "#2F6A46",
};

export const STRENGTH_BAR_COLORS: Record<1 | 2 | 3 | 4, string[]> = {
  1: ["#D9534F", "#D8E8DA", "#D8E8DA", "#D8E8DA"],
  2: ["#4C7A5B", "#4C7A5B", "#D8E8DA", "#D8E8DA"],
  3: ["#4C7A5B", "#4C7A5B", "#D7A53D", "#D8E8DA"],
  4: ["#2F6A46", "#2F6A46", "#2F6A46", "#2F6A46"],
};
