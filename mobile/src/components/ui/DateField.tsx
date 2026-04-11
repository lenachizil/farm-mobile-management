import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";

const MONTHS_RO = [
  "Ianuarie",
  "Februarie",
  "Martie",
  "Aprilie",
  "Mai",
  "Iunie",
  "Iulie",
  "August",
  "Septembrie",
  "Octombrie",
  "Noiembrie",
  "Decembrie",
];

function getDaysInMonth(year: number, month1To12: number) {
  return new Date(year, month1To12, 0).getDate();
}

function clampToMaximumDate(date: Date, maximumDate?: Date) {
  if (!maximumDate) return date;
  if (date <= maximumDate) return date;
  return new Date(
    maximumDate.getFullYear(),
    maximumDate.getMonth(),
    maximumDate.getDate(),
  );
}

type DropdownOption = {
  id: string;
  label: string;
};

type PartDropdownProps = {
  label: string;
  valueLabel: string;
  options: DropdownOption[];
  onSelect: (id: string) => void;
};

function PartDropdown({ label, valueLabel, options, onSelect }: PartDropdownProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <View style={styles.dropdownWrap}>
        <Text style={styles.partLabel}>{label}</Text>
        <Pressable
          style={({ pressed }) => [
            styles.dropdownBtn,
            pressed && styles.dropdownBtnPressed,
          ]}
          onPress={() => setOpen(true)}
        >
          <Text style={styles.dropdownValue}>{valueLabel}</Text>
          <Text style={styles.chevron}>v</Text>
        </Pressable>
      </View>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

        <View style={styles.sheet}>
          <Text style={styles.title}>{label}</Text>

          <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
            {options.map((option) => (
              <Pressable
                key={option.id}
                style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}
                onPress={() => {
                  onSelect(option.id);
                  setOpen(false);
                }}
              >
                <Text style={styles.optionText}>{option.label}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable onPress={() => setOpen(false)} style={styles.closeBtn}>
            <Text style={styles.closeText}>Închide</Text>
          </Pressable>
        </View>
      </Modal>
    </>
  );
}

type Props = {
  label: string;
  value: Date | null;
  onChange: (d: Date) => void;
  placeholder?: string;
  maximumDate?: Date;
  minYear?: number;
  maxYear?: number;
};

export function DateField({
  label,
  value,
  onChange,
  maximumDate,
  minYear = 1950,
  maxYear,
}: Props) {
  const today = new Date();
  const finalMaxYear = maxYear ?? today.getFullYear();

  const fallback = new Date();
  const currentYear = value?.getFullYear() ?? fallback.getFullYear();
  const currentMonth = (value?.getMonth() ?? fallback.getMonth()) + 1;
  const currentDay = value?.getDate() ?? fallback.getDate();

  const yearOptions = useMemo<DropdownOption[]>(() => {
    const options: DropdownOption[] = [];
    for (let y = finalMaxYear; y >= minYear; y -= 1) {
      options.push({ id: String(y), label: String(y) });
    }
    return options;
  }, [finalMaxYear, minYear]);

  const monthOptions = useMemo<DropdownOption[]>(() => {
    const maxMonth =
      maximumDate && currentYear === maximumDate.getFullYear()
        ? maximumDate.getMonth() + 1
        : 12;

    return Array.from({ length: maxMonth }, (_, i) => ({
      id: String(i + 1),
      label: MONTHS_RO[i],
    }));
  }, [currentYear, maximumDate]);

  const dayOptions = useMemo<DropdownOption[]>(() => {
    const maxDayByMonth = getDaysInMonth(currentYear, currentMonth);
    const maxDay =
      maximumDate &&
      currentYear === maximumDate.getFullYear() &&
      currentMonth === maximumDate.getMonth() + 1
        ? Math.min(maxDayByMonth, maximumDate.getDate())
        : maxDayByMonth;

    return Array.from({ length: maxDay }, (_, i) => {
      const day = i + 1;
      return {
        id: String(day),
        label: String(day).padStart(2, "0"),
      };
    });
  }, [currentMonth, currentYear, maximumDate]);

  function updateDatePart(parts: { year?: number; month?: number; day?: number }) {
    const nextYear = parts.year ?? currentYear;
    const nextMonth = parts.month ?? currentMonth;
    const desiredDay = parts.day ?? currentDay;
    const safeDay = Math.min(desiredDay, getDaysInMonth(nextYear, nextMonth));

    const nextDate = clampToMaximumDate(
      new Date(nextYear, nextMonth - 1, safeDay),
      maximumDate,
    );

    onChange(nextDate);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.fieldLabel}>{label}</Text>

      <View style={styles.row}>
        <PartDropdown
          label="Zi"
          valueLabel={String(currentDay).padStart(2, "0")}
          options={dayOptions}
          onSelect={(id) => updateDatePart({ day: Number(id) })}
        />

        <PartDropdown
          label="Lună"
          valueLabel={MONTHS_RO[currentMonth - 1]}
          options={monthOptions}
          onSelect={(id) => updateDatePart({ month: Number(id) })}
        />

        <PartDropdown
          label="An"
          valueLabel={String(currentYear)}
          options={yearOptions}
          onSelect={(id) => updateDatePart({ year: Number(id) })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  dropdownWrap: {
    flex: 1,
    gap: 6,
  },
  partLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    color: colors.inkPale,
  },
  dropdownBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownBtnPressed: {
    backgroundColor: colors.cream,
  },
  dropdownValue: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },
  chevron: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 12,
    color: colors.sageDark,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    marginHorizontal: 16,
    marginTop: 120,
    backgroundColor: colors.warmWhite,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 14,
  },
  title: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.ink,
    marginBottom: 10,
  },
  optionsList: {
    maxHeight: 280,
  },
  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionPressed: {
    backgroundColor: colors.cream,
  },
  optionText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.ink,
  },

  closeBtn: {
    marginTop: 12,
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
  },
  closeText: {
    fontFamily: "DMSans_600SemiBold",
    color: colors.sageDark,
    fontSize: 14,
  },
});
