import React, { useMemo, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Calendar } from "react-native-calendars";
import { colors } from "../../theme/colors";
import { AppInput } from "./AppInput";

function toISO(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatDDMMYYYY(d: Date | null) {
  if (!d) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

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
  placeholder,
  maximumDate,
  minYear = 1950,
  maxYear,
}: Props) {
  const [open, setOpen] = useState(false);

  const today = new Date();
  const finalMaxYear = maxYear ?? today.getFullYear();

  const initial = value ?? new Date(2000, 0, 1);
  const [year, setYear] = useState<number>(initial.getFullYear());
  const [month, setMonth] = useState<number>(initial.getMonth()); // 0-11

  const currentMonthISO = useMemo(() => {
    const mm = String(month + 1).padStart(2, "0");
    return `${year}-${mm}-01`;
  }, [year, month]);

  const marked = useMemo(() => {
    if (!value) return {};
    return { [toISO(value)]: { selected: true, selectedColor: colors.sage } };
  }, [value]);

  const canGoNextMonth = useMemo(() => {
    if (!maximumDate) return true;
    const next = new Date(year, month + 1, 1);
    return (
      next <= new Date(maximumDate.getFullYear(), maximumDate.getMonth(), 1)
    );
  }, [year, month, maximumDate]);

  const canGoPrevMonth = useMemo(() => {
    const prev = new Date(year, month - 1, 1);
    return prev.getFullYear() >= minYear;
  }, [year, month, minYear]);

  function goMonth(delta: number) {
    const next = new Date(year, month + delta, 1);
    const nextYear = next.getFullYear();
    const nextMonth = next.getMonth();

    if (nextYear < minYear || nextYear > finalMaxYear) return;
    if (
      maximumDate &&
      next > new Date(maximumDate.getFullYear(), maximumDate.getMonth(), 1)
    ) {
      return;
    }

    setYear(nextYear);
    setMonth(nextMonth);
  }

  function changeYear(delta: number) {
    const nextYear = year + delta;
    if (nextYear < minYear || nextYear > finalMaxYear) return;

    if (
      maximumDate &&
      new Date(nextYear, month, 1) >
        new Date(maximumDate.getFullYear(), maximumDate.getMonth(), 1)
    ) {
      return;
    }

    setYear(nextYear);
  }

  return (
    <>
      <Pressable
        onPress={() => {
          const d = value ?? new Date(2000, 0, 1);
          setYear(d.getFullYear());
          setMonth(d.getMonth());
          setOpen(true);
        }}
      >
        <AppInput
          label={label}
          value={formatDDMMYYYY(value)}
          placeholder={placeholder ?? "Selectează data"}
          editable={false}
          pointerEvents="none"
        />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

        <View style={styles.sheet}>
          <Text style={styles.title}>{label}</Text>

          <View style={styles.controlsRow}>
            <View style={styles.monthRow}>
              <Pressable
                onPress={() => goMonth(-1)}
                disabled={!canGoPrevMonth}
                style={[
                  styles.navBtn,
                  !canGoPrevMonth && styles.navBtnDisabled,
                ]}
              >
                <Text style={styles.navBtnText}>{"‹"}</Text>
              </Pressable>
              <Text style={styles.monthText}>{MONTHS_RO[month]}</Text>
              <Pressable
                onPress={() => goMonth(1)}
                disabled={!canGoNextMonth}
                style={[
                  styles.navBtn,
                  !canGoNextMonth && styles.navBtnDisabled,
                ]}
              >
                <Text style={styles.navBtnText}>{"›"}</Text>
              </Pressable>
            </View>

            <View style={styles.yearRow}>
              <Pressable onPress={() => changeYear(-1)} style={styles.navBtn}>
                <Text style={styles.navBtnText}>−</Text>
              </Pressable>
              <Text style={styles.yearText}>{year}</Text>
              <Pressable onPress={() => changeYear(1)} style={styles.navBtn}>
                <Text style={styles.navBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          <Calendar
            key={currentMonthISO}
            current={currentMonthISO}
            markedDates={marked}
            maxDate={maximumDate ? toISO(maximumDate) : undefined}
            hideArrows
            hideExtraDays={false}
            hideDayNames={false}
            renderHeader={() => null}
            onDayPress={(day) => {
              const [y, m, d] = day.dateString.split("-").map(Number);
              onChange(new Date(y, m - 1, d));
              setOpen(false);
            }}
            theme={{
              backgroundColor: colors.warmWhite,
              calendarBackground: colors.warmWhite,
              textSectionTitleColor: colors.muted,
              dayTextColor: colors.ink,
              monthTextColor: colors.ink,
              selectedDayTextColor: "#fff",
              todayTextColor: colors.sageDark,
              textDayFontFamily: "DMSans_400Regular",
              textMonthFontFamily: "DMSans_600SemiBold",
              textDayHeaderFontFamily: "DMSans_500Medium",
            }}
          />

          <Pressable onPress={() => setOpen(false)} style={styles.closeBtn}>
            <Text style={styles.closeText}>Închide</Text>
          </Pressable>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    marginHorizontal: 16,
    marginTop: 110,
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

  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 10,
  },
  monthRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  yearRow: { flexDirection: "row", alignItems: "center", gap: 8 },

  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  navBtnDisabled: { opacity: 0.4 },
  navBtnText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 18,
    color: colors.sageDark,
    lineHeight: 18,
  },

  monthText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.ink,
    minWidth: 90,
    textAlign: "center",
  },
  yearText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.ink,
    minWidth: 46,
    textAlign: "center",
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
