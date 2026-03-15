import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import { useCreateResourceMutation } from "../../features/resources/resourceApi";
import { RESOURCE_FILTER_OPTIONS } from "../../features/resources/resourceDisplay";
import type { ResourceCategory } from "../../features/resources/resourceTypes";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";

export function CreateResourceScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ResourceCategory | null>(null);
  const [unit, setUnit] = useState("kg");
  const [currentStock, setCurrentStock] = useState("0");
  const [minimumStock, setMinimumStock] = useState("0");
  const [subdivisionId, setSubdivisionId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const [createResource, { isLoading }] = useCreateResourceMutation();

  const { data: subdivisions = [] } = useGetMySubdivisionsQuery(
    { activeOnly: true },
    { refetchOnMountOrArgChange: true },
  );

  const categoryOptions = RESOURCE_FILTER_OPTIONS.filter(
    (item) => item.value !== "all",
  ).map((item) => ({
    id: item.value as ResourceCategory,
    label: item.label,
  }));

  const subdivisionOptions = [
    { id: "none", label: "Fără subdiviziune" },
    ...subdivisions.map((item) => ({ id: item.id, label: item.name })),
  ];

  const parsedCurrentStock = Number(currentStock.replace(",", "."));
  const parsedMinimumStock = Number(minimumStock.replace(",", "."));

  const canSubmit =
    name.trim().length > 0 &&
    !!category &&
    unit.trim().length > 0 &&
    !Number.isNaN(parsedCurrentStock) &&
    !Number.isNaN(parsedMinimumStock) &&
    parsedCurrentStock >= 0 &&
    parsedMinimumStock >= 0 &&
    !isLoading;

  const onSubmit = async () => {
    if (!canSubmit || !category) return;

    try {
      await createResource({
        name: name.trim(),
        category,
        unit: unit.trim(),
        currentStock: parsedCurrentStock,
        minimumStock: parsedMinimumStock,
        subdivisionId:
          subdivisionId && subdivisionId !== "none" ? subdivisionId : undefined,
        notes: notes.trim() || undefined,
      }).unwrap();

      Alert.alert("Succes", "Resursa a fost creată.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      let message = "Crearea resursei a eșuat.";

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
        <View>
          <Text style={styles.title}>Resursă nouă</Text>
          <Text style={styles.subtitle}>
            Adaugă o resursă consumabilă în stoc
          </Text>
        </View>

        <AppInput
          label="Denumire"
          value={name}
          onChangeText={setName}
          placeholder="ex. Vitamina D3"
        />

        <SelectField
          label="Categorie"
          value={category}
          options={categoryOptions}
          onChange={(value) => setCategory(value as ResourceCategory)}
        />

        <View style={styles.row2}>
          <View style={styles.col}>
            <AppInput
              label="Stoc curent"
              value={currentStock}
              onChangeText={setCurrentStock}
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.col}>
            <AppInput
              label="Prag minim"
              value={minimumStock}
              onChangeText={setMinimumStock}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <AppInput
          label="Unitate"
          value={unit}
          onChangeText={setUnit}
          placeholder="kg"
          autoCapitalize="none"
        />

        <SelectField
          label="Subdiviziune"
          value={subdivisionId ?? "none"}
          options={subdivisionOptions}
          onChange={setSubdivisionId}
        />

        <AppInput
          label="Note"
          value={notes}
          onChangeText={setNotes}
          placeholder="Opțional"
        />

        <AppButton
          title={isLoading ? "Se creează..." : "Creează resursa"}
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

  row2: {
    flexDirection: "row",
    gap: 12,
  },
  col: { flex: 1 },

  bottomLine: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});
