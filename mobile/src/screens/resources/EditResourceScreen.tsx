import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import {
  useGetResourceByIdQuery,
  useUpdateResourceMutation,
} from "../../features/resources/resourceApi";
import { RESOURCE_FILTER_OPTIONS } from "../../features/resources/resourceDisplay";
import type { ResourceCategory } from "../../features/resources/resourceTypes";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";

export function EditResourceScreen({ navigation, route }: any) {
  const { resourceId } = route.params;

  const {
    data: resource,
    isLoading: isResourceLoading,
    isError,
  } = useGetResourceByIdQuery(resourceId);

  const { data: subdivisions = [] } = useGetMySubdivisionsQuery(
    { activeOnly: true },
    { refetchOnMountOrArgChange: true },
  );

  const [updateResource, { isLoading }] = useUpdateResourceMutation();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<ResourceCategory | null>(null);
  const [unit, setUnit] = useState("kg");
  const [minimumStock, setMinimumStock] = useState("0");
  const [subdivisionId, setSubdivisionId] = useState<string>("none");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!resource) return;

    setName(resource.name);
    setCategory(resource.category);
    setUnit(resource.unit);
    setMinimumStock(String(resource.minimumStock));
    setSubdivisionId(resource.subdivisionId ?? "none");
    setNotes(resource.notes ?? "");
  }, [resource]);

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

  if (isResourceLoading) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Se încarcă resursa...</Text>
        </FormScreen>
      </Screen>
    );
  }

  if (isError || !resource) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Resursa nu a putut fi încărcată.</Text>
          <View style={styles.bottomLine}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.bottomLink}>Înapoi</Text>
            </Pressable>
          </View>
        </FormScreen>
      </Screen>
    );
  }

  const parsedMinimumStock = Number(minimumStock.replace(",", "."));

  const canSubmit =
    name.trim().length > 0 &&
    !!category &&
    unit.trim().length > 0 &&
    !Number.isNaN(parsedMinimumStock) &&
    parsedMinimumStock >= 0 &&
    !isLoading;

  const onSubmit = async () => {
    if (!canSubmit || !category) return;

    try {
      await updateResource({
        id: resource.id,
        name: name.trim(),
        category,
        unit: unit.trim(),
        minimumStock: parsedMinimumStock,
        subdivisionId: subdivisionId === "none" ? null : subdivisionId,
        notes: notes.trim(),
      }).unwrap();

      Alert.alert("Succes", "Resursa a fost actualizată.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      let message = "Actualizarea resursei a eșuat.";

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
          <Text style={styles.title}>Editează resursa</Text>
          <Text style={styles.subtitle}>Actualizează detaliile resursei</Text>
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
              value={String(resource.currentStock)}
              editable={false}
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
          value={subdivisionId}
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
          title={isLoading ? "Se salvează..." : "Salvează modificările"}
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
