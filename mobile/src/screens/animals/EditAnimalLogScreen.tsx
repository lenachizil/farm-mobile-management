import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppButton } from "../../components/ui/AppButton";
import { AppInput } from "../../components/ui/AppInput";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import {
  useGetAnimalLogByIdQuery,
  useUpdateAnimalLogMutation,
} from "../../features/animals/animalApi";
import {
  formatDateToIso,
  parseDate,
} from "../../features/animals/animalDisplay";
import {
  extractErrorMessage,
  parseNumericValue,
} from "../../features/animals/animalFormHelpers";
import { ANIMAL_LOG_TYPE_OPTIONS } from "../../features/animals/animalLogDisplay";
import type { AnimalLogType } from "../../features/animals/animalTypes";
import { colors } from "../../theme/colors";

export function EditAnimalLogScreen({ navigation, route }: any) {
  const { logId } = route.params;
  const {
    data: log,
    isLoading: isLogLoading,
    isError,
  } = useGetAnimalLogByIdQuery(logId);
  const [updateAnimalLog, { isLoading }] = useUpdateAnimalLogMutation();

  const [type, setType] = useState<AnimalLogType | null>(null);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState<Date | null>(null);
  const [numericValueRaw, setNumericValueRaw] = useState("");
  const [unit, setUnit] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!log) {
      return;
    }

    setType(log.type);
    setTitle(log.title);
    setEventDate(parseDate(log.eventDate));
    setNumericValueRaw(
      log.numericValue !== null ? String(log.numericValue) : "",
    );
    setUnit(log.unit ?? "");
    setDescription(log.description ?? "");
  }, [log]);

  const numericValue = useMemo(
    () => parseNumericValue(numericValueRaw),
    [numericValueRaw],
  );
  const normalizedNumericValue =
    numericValueRaw.trim().length === 0 ? null : numericValue;

  if (isLogLoading) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Se încarcă datele intervenției...</Text>
        </FormScreen>
      </Screen>
    );
  }

  if (isError || !log) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>
            Intervenția nu a putut fi încărcată.
          </Text>
          <View style={styles.bottomLine}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.bottomLink}>Înapoi</Text>
            </Pressable>
          </View>
        </FormScreen>
      </Screen>
    );
  }

  const normalizedBirthDate = eventDate ? formatDateToIso(eventDate) : null;
  const isDirty =
    type !== log.type ||
    title.trim() !== log.title ||
    normalizedBirthDate !== log.eventDate.slice(0, 10) ||
    normalizedNumericValue !== log.numericValue ||
    (unit.trim() || "") !== (log.unit ?? "") ||
    (description.trim() || "") !== (log.description ?? "");

  const canSubmit =
    isDirty &&
    type !== null &&
    title.trim().length > 0 &&
    eventDate !== null &&
    normalizedNumericValue !== undefined &&
    !isLoading;

  const onSubmit = async () => {
    if (!canSubmit || !type || !eventDate) {
      return;
    }

    try {
      await updateAnimalLog({
        id: log.id,
        type,
        title: title.trim(),
        eventDate: formatDateToIso(eventDate),
        numericValue:
          normalizedNumericValue === null ? undefined : normalizedNumericValue,
        unit: unit.trim() || undefined,
        description: description.trim() || undefined,
      }).unwrap();

      Alert.alert("Succes", "Intervenția a fost actualizată.", [
        {
          text: "OK",
          onPress: () =>
            navigation.replace("AnimalLogDetails", {
              logId: log.id,
            }),
        },
      ]);
    } catch (error: any) {
      const message = extractErrorMessage(
        error,
        "Actualizarea intervenției a eșuat.",
      );
      Alert.alert("Eroare", message);
    }
  };

  return (
    <Screen>
      <FormScreen>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Editează intervenția</Text>
            <Text style={styles.subtitle}>{log.title}</Text>
          </View>
        </View>

        <SelectField
          label="Tip intervenție *"
          value={type}
          options={ANIMAL_LOG_TYPE_OPTIONS}
          onChange={(value) => setType(value as AnimalLogType)}
          placeholder="Selectează tipul"
        />

        <AppInput
          label="Titlu *"
          value={title}
          onChangeText={setTitle}
          placeholder="ex: Vaccinare anuală"
        />

        <DateField
          label="Data intervenției *"
          value={eventDate}
          onChange={setEventDate}
          maximumDate={new Date()}
        />

        <View style={styles.row2}>
          <View style={styles.col}>
            <AppInput
              label="Valoare numerică"
              value={numericValueRaw}
              onChangeText={setNumericValueRaw}
              placeholder="22"
              keyboardType="decimal-pad"
            />
          </View>
          <View style={styles.col}>
            <AppInput
              label="Unitate"
              value={unit}
              onChangeText={setUnit}
              placeholder="L/zi, kg, ml"
            />
          </View>
        </View>

        <View style={styles.notesGroup}>
          <Text style={styles.notesLabel}>Descriere</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Detalii despre intervenție"
            placeholderTextColor={colors.muted}
            multiline
            textAlignVertical="top"
            style={styles.notesInput}
          />
        </View>

        <AppButton
          title={isLoading ? "Se salvează..." : "Salvează modificările"}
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
  row2: {
    flexDirection: "row",
    gap: 12,
  },
  col: {
    flex: 1,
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
