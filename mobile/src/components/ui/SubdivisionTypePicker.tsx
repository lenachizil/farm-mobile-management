import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";
import type { SubdivisionType } from "../../features/subdivisions/subdivisionTypes";

const TYPE_OPTIONS: { value: SubdivisionType; label: string }[] = [
  { value: "FIELD", label: "Câmp" },
  { value: "BARN", label: "Grajd" },
  { value: "WAREHOUSE", label: "Depozit" },
  { value: "GREENHOUSE", label: "Seră" },
  { value: "OTHER", label: "Altul" },
];

type Props = {
  value: SubdivisionType | null;
  onChange: (v: SubdivisionType) => void;
  required?: boolean;
};

export function SubdivisionTypePicker({ value, onChange, required }: Props) {
  const [open, setOpen] = useState(false);
  const selected = TYPE_OPTIONS.find((o) => o.value === value);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Tip sector{required ? " *" : ""}</Text>
      <Pressable
        style={styles.trigger}
        onPress={() => setOpen((p) => !p)}
      >
        <Text
          style={[styles.triggerText, !selected && styles.placeholder]}
        >
          {selected ? selected.label : "Selectează tipul"}
        </Text>
        <MaterialCommunityIcons
          name={open ? "chevron-up" : "chevron-right"}
          size={18}
          color={colors.inkPale}
        />
      </Pressable>

      {open && (
        <View style={styles.dropdown}>
          {TYPE_OPTIONS.map((opt, index) => (
            <React.Fragment key={opt.value}>
              <Pressable
                style={({ pressed }) => [
                  styles.option,
                  pressed && styles.optionPressed,
                  opt.value === value && styles.optionSelected,
                ]}
                onPress={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    opt.value === value && styles.optionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
                {opt.value === value && (
                  <MaterialCommunityIcons
                    name="check"
                    size={16}
                    color={colors.sage}
                  />
                )}
              </Pressable>

              {index < TYPE_OPTIONS.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.ink,
  },
  placeholder: { color: colors.inkPale },
  dropdown: {
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: "hidden",
    marginTop: -4,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  optionPressed: { backgroundColor: colors.border },
  optionSelected: { backgroundColor: "#EEF5F0" },
  optionText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    color: colors.ink,
  },
  optionTextSelected: {
    fontFamily: "DMSans_600SemiBold",
    color: colors.sageDark,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 14,
  },
});
