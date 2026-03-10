import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

type SubdivisionType = "FIELD" | "BARN" | "WAREHOUSE" | "GREENHOUSE" | "OTHER";

const TYPE_OPTIONS: { value: SubdivisionType; label: string }[] = [
  { value: "FIELD", label: "Câmp" },
  { value: "BARN", label: "Grajd" },
  { value: "WAREHOUSE", label: "Depozit" },
  { value: "GREENHOUSE", label: "Seră" },
  { value: "OTHER", label: "Altul" },
];

// --- Mock data (înlocuiește cu parametrul de navigare când conectezi backend-ul) ---
const MOCK_SUBDIVISION = {
  id: "s1",
  name: "Sector A – Bovine",
  type: "BARN" as SubdivisionType,
  isActive: true,
};

function TypePicker({
  value,
  onChange,
}: {
  value: SubdivisionType;
  onChange: (v: SubdivisionType) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = TYPE_OPTIONS.find((o) => o.value === value);

  return (
    <View style={pickerStyles.wrap}>
      <Text style={pickerStyles.label}>Tip sector</Text>
      <Pressable
        style={pickerStyles.trigger}
        onPress={() => setOpen((p) => !p)}
      >
        <Text style={pickerStyles.triggerText}>
          {selected?.label ?? value}
        </Text>
        <MaterialCommunityIcons
          name={open ? "chevron-up" : "chevron-right"}
          size={18}
          color={colors.inkPale}
        />
      </Pressable>
      {open && (
        <View style={pickerStyles.dropdown}>
          {TYPE_OPTIONS.map((opt, index) => (
            <React.Fragment key={opt.value}>
              <Pressable
                style={({ pressed }) => [
                  pickerStyles.option,
                  pressed && pickerStyles.optionPressed,
                  opt.value === value && pickerStyles.optionSelected,
                ]}
                onPress={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <Text
                  style={[
                    pickerStyles.optionText,
                    opt.value === value && pickerStyles.optionTextSelected,
                  ]}
                >
                  {opt.label}
                </Text>
                {opt.value === value && (
                  <MaterialCommunityIcons name="check" size={16} color={colors.sage} />
                )}
              </Pressable>
              {index < TYPE_OPTIONS.length - 1 && (
                <View style={pickerStyles.divider} />
              )}
            </React.Fragment>
          ))}
        </View>
      )}
    </View>
  );
}

export function EditSubdivisionScreen({ navigation, route }: any) {
  // const { subdivisionId } = route.params;
  const sub = MOCK_SUBDIVISION;

  const [name, setName] = useState(sub.name);
  const [type, setType] = useState<SubdivisionType>(sub.type);
  const [isActive, setIsActive] = useState(sub.isActive);

  const isDirty =
    name !== sub.name || type !== sub.type || isActive !== sub.isActive;

  const canSubmit = isDirty && name.trim().length > 0;

  const onSubmit = async () => {
    // await updateSubdivision({ id: subdivisionId, name, type, isActive }).unwrap()
    navigation.goBack();
  };

  return (
    <Screen>
      <FormScreen>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Editare sector</Text>
            <Text style={styles.subtitle}>{sub.name}</Text>
          </View>
          <View style={styles.iconBubble}>
            <MaterialCommunityIcons
              name="layers-outline"
              size={20}
              color={colors.inkSoft}
            />
          </View>
        </View>

        <AppInput
          label="Numele sectorului"
          value={name}
          onChangeText={setName}
          placeholder="ex: Sector A – Bovine"
        />

        <TypePicker value={type} onChange={setType} />

        {/* Toggle isActive */}
        <View style={styles.toggleCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleLabel}>Sector activ</Text>
            <Text style={styles.toggleHint}>
              Dezactivarea ascunde sectorul din rapoarte
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: colors.border, true: colors.sage }}
            thumbColor={colors.warmWhite}
          />
        </View>

        <AppButton
          title="Salvează modificările"
          onPress={onSubmit}
          disabled={!canSubmit}
        />

        <View style={styles.bottomLine}>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </FormScreen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  title: {
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: colors.ink,
    lineHeight: 34,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },

  toggleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  toggleLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  toggleHint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
  },

  bottomLine: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 4,
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});

const pickerStyles = StyleSheet.create({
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
  optionPressed: {
    backgroundColor: colors.border,
  },
  optionSelected: {
    backgroundColor: "#EEF5F0",
  },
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