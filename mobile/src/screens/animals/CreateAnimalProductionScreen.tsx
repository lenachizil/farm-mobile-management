import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppButton } from "../../components/ui/AppButton";
import { AppInput } from "../../components/ui/AppInput";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { useCreateAnimalProductionMutation, useGetAnimalByIdQuery } from "../../features/animals/animalApi";
import { formatDateToIso } from "../../features/animals/animalDisplay";
import { extractErrorMessage, parseNumericValue } from "../../features/animals/animalFormHelpers";
import {
  ANIMAL_PRODUCTION_TYPE_OPTIONS,
  getAnimalProductionUnit,
  isFixedAnimalProductionUnit,
} from "../../features/animals/animalProductionDisplay";
import type { AnimalProductionType } from "../../features/animals/animalTypes";
import { colors } from "../../theme/colors";
import { useOfflineSync } from "../../features/sync/OfflineSyncProvider";
import {
  createClientOperationId,
  enqueueOfflineOperation,
  isLikelyNetworkError,
} from "../../features/sync/offlineSync";

export function CreateAnimalProductionScreen({ navigation, route }: any) {
  const { animalId } = route.params;
  const { data: animal, isLoading: isAnimalLoading, isError } = useGetAnimalByIdQuery(animalId);
  const [createAnimalProduction, { isLoading }] = useCreateAnimalProductionMutation();
  const { isOnline, refreshPendingCount } = useOfflineSync();

  const [metricType, setMetricType] = useState<AnimalProductionType | null>(null);
  const [quantityRaw, setQuantityRaw] = useState("");
  const [eventDate, setEventDate] = useState<Date | null>(new Date());
  const [unit, setUnit] = useState("");
  const [notes, setNotes] = useState("");

  const quantity = useMemo(() => parseNumericValue(quantityRaw), [quantityRaw]);
  const fixedUnit = metricType ? getAnimalProductionUnit(metricType) : "";
  const isFixedUnit = metricType ? isFixedAnimalProductionUnit(metricType) : false;

  useEffect(() => {
    if (!metricType) {
      return;
    }

    if (isFixedUnit) {
      setUnit(fixedUnit);
    }
  }, [fixedUnit, isFixedUnit, metricType]);

  if (isAnimalLoading) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Se încarcă datele animalului...</Text>
        </FormScreen>
      </Screen>
    );
  }

  if (isError || !animal) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Animalul nu a putut fi încărcat.</Text>
          <View style={styles.bottomLine}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.bottomLink}>Înapoi</Text>
            </Pressable>
          </View>
        </FormScreen>
      </Screen>
    );
  }

  const canSubmit =
    metricType !== null &&
    quantity !== undefined &&
    quantity > 0 &&
    eventDate !== null &&
    (isFixedUnit ? unit.trim() === fixedUnit : unit.trim().length > 0) &&
    !isLoading;

  const queueProduction = async (payload: {
    metricType: AnimalProductionType;
    quantity: number;
    unit: string;
    eventDate: string;
    notes?: string;
    clientOperationId: string;
  }) => {
    await enqueueOfflineOperation({
      operationType: "animal_production_create",
      endpoint: `/animals/${animalId}/productions`,
      method: "POST",
      payload,
      clientOperationId: payload.clientOperationId,
    });
    await refreshPendingCount();

    Alert.alert("Salvat offline", "Productia a fost salvata local si va fi sincronizata la reconectare.", [
      {
        text: "OK",
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  const onSubmit = async () => {
    if (!canSubmit || !metricType || !eventDate || quantity === undefined) {
      return;
    }

    const clientOperationId = createClientOperationId();
    const payload = {
      metricType,
      quantity,
      unit: unit.trim(),
      eventDate: formatDateToIso(eventDate),
      notes: notes.trim() || undefined,
      clientOperationId,
    };

    if (!isOnline) {
      await queueProduction(payload);
      return;
    }

    try {
      const created = await createAnimalProduction({
        animalId,
        data: payload,
      }).unwrap();

      Alert.alert("Succes", "Producția a fost creată.", [
        {
          text: "OK",
          onPress: () =>
            navigation.replace("AnimalProductionDetails", {
              productionId: created.id,
            }),
        },
      ]);
    } catch (error: any) {
      if (isLikelyNetworkError(error)) {
        await queueProduction(payload);
        return;
      }

      const message = extractErrorMessage(error, "Crearea producției a eșuat.");
      Alert.alert("Eroare", message);
    }
  };

  return (
    <Screen>
      <FormScreen>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Producție nouă</Text>
            <Text style={styles.subtitle}>{animal.name ?? animal.code}</Text>
          </View>
        </View>

        <SelectField
          label="Tip producție *"
          value={metricType}
          options={ANIMAL_PRODUCTION_TYPE_OPTIONS}
          onChange={(value) => setMetricType(value as AnimalProductionType)}
          placeholder="Selectează tipul"
        />

        <AppInput
          label="Cantitate *"
          value={quantityRaw}
          onChangeText={setQuantityRaw}
          placeholder="ex: 12.5"
          keyboardType="decimal-pad"
        />

        <AppInput
          label="Unitate *"
          value={unit}
          onChangeText={setUnit}
          editable={!isFixedUnit}
          placeholder={
            metricType ? (isFixedUnit ? fixedUnit : "ex: kg") : "Selectează tipul"
          }
        />

        <DateField
          label="Data producției *"
          value={eventDate}
          onChange={setEventDate}
          maximumDate={new Date()}
        />

        <View style={styles.notesGroup}>
          <Text style={styles.notesLabel}>Observații</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Detalii despre producție"
            placeholderTextColor={colors.muted}
            multiline
            textAlignVertical="top"
            style={styles.notesInput}
          />
        </View>

        <AppButton
          title={isLoading ? "Se creează..." : "Creează producția"}
          disabled={!canSubmit}
          onPress={onSubmit}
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
  headerCopy: {
    flex: 1,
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
  notesGroup: {
    gap: 6,
  },
  notesLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  notesInput: {
    minHeight: 112,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.ink,
  },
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
