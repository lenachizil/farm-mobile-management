import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

import { useCreateSubdivisionMutation } from "../../features/subdivisions/subdivisionApi";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import type { SubdivisionType } from "../../features/subdivisions/subdivisionTypes";

const TYPE_OPTIONS: { value: SubdivisionType; label: string }[] = [
  { value: "FIELD", label: "Câmp" },
  { value: "BARN", label: "Grajd" },
  { value: "WAREHOUSE", label: "Depozit" },
  { value: "GREENHOUSE", label: "Seră" },
  { value: "OTHER", label: "Altul" },
];

function TypePicker({
  value,
  onChange,
}: {
  value: SubdivisionType | null;
  onChange: (v: SubdivisionType) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = TYPE_OPTIONS.find((o) => o.value === value);

  return (
    <View style={pickerStyles.wrap}>
      <Text style={pickerStyles.label}>Tip sector *</Text>
      <Pressable
        style={pickerStyles.trigger}
        onPress={() => setOpen((p) => !p)}
      >
        <Text
          style={[
            pickerStyles.triggerText,
            !selected && pickerStyles.placeholder,
          ]}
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
                  <MaterialCommunityIcons
                    name="check"
                    size={16}
                    color={colors.sage}
                  />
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

export function CreateSubdivisionScreen({ navigation }: any) {
  const { data: farm } = useGetMyFarmQuery();
  const [createSubdivision, { isLoading }] = useCreateSubdivisionMutation();

  const [name, setName] = useState("");
  const [type, setType] = useState<SubdivisionType | null>(null);

  const canSubmit = name.trim().length > 0 && type !== null && !isLoading;

  const onSubmit = async () => {
    if (!canSubmit || !type) return;

    try {
      await createSubdivision({
        name: name.trim(),
        type,
      }).unwrap();
      Alert.alert("Succes", "Subdiviziunea a fost creată.", [
        {
          text: "OK",
          onPress: () => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.replace("HomeOwner");
            }
          },
        },
      ]);
    } catch (error: any) {
      let message = "Crearea subdiviziunii a eșuat.";

      if (error?.data?.message) {
        if (Array.isArray(error.data.message)) {
          message = error.data.message.join("\n");
        } else {
          message = error.data.message;
        }
      }

      Alert.alert("Eroare", message);
    }
  };

  return (
    <Screen>
      <FormScreen>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Sector nou</Text>
            <Text style={styles.subtitle}>{farm?.name ?? "Ferma ta"}</Text>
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
          label="Numele sectorului *"
          value={name}
          onChangeText={setName}
          placeholder="ex: Sector A – Bovine"
        />

        <TypePicker value={type} onChange={setType} />

        <AppButton
          title={isLoading ? "Se creează..." : "Creează sectorul"}
          onPress={onSubmit}
          disabled={!canSubmit}
        />

        <View style={styles.bottomLine}>
          <Pressable
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.replace("HomeOwner");
              }
            }}
          >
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
