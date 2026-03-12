import React, { useMemo, useState } from "react";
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
  ANIMAL_SEX_OPTIONS,
  ANIMAL_SPECIES_OPTIONS,
  formatDateToIso,
} from "../../features/animals/animalDisplay";
import {
  canSubmitAnimalForm,
  extractErrorMessage,
} from "../../features/animals/animalFormHelpers";
import { useCreateAnimalMutation } from "../../features/animals/animalApi";
import type {
  AnimalSex,
  AnimalSpecies,
} from "../../features/animals/animalTypes";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";
import { colors } from "../../theme/colors";

export function CreateAnimalScreen({ navigation }: any) {
  const { data: farm } = useGetMyFarmQuery();
  const [createAnimal, { isLoading }] = useCreateAnimalMutation();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<AnimalSpecies | null>(null);
  const [breed, setBreed] = useState("");
  const [sex, setSex] = useState<AnimalSex | null>(null);
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [subdivisionId, setSubdivisionId] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [notes, setNotes] = useState("");

  const { data: subdivisions = [], isLoading: isSubdivisionsLoading } =
    useGetMySubdivisionsQuery(
      { activeOnly: true },
      {
        refetchOnMountOrArgChange: true,
      },
    );

  const subdivisionOptions = useMemo(
    () =>
      subdivisions.map((subdivision) => ({
        id: subdivision.id,
        label: subdivision.name,
      })),
    [subdivisions],
  );

  const hasSubdivisions = subdivisionOptions.length > 0;

  const canSubmit = canSubmitAnimalForm({
    code,
    species,
    breed,
    sex,
    birthDate,
    subdivisionId,
    hasSubdivisions,
    isLoading,
  });

  const onSubmit = async () => {
    if (!canSubmit || !species || !sex || !birthDate || !subdivisionId) {
      return;
    }

    try {
      await createAnimal({
        code: code.trim().toUpperCase(),
        name: name.trim() || undefined,
        species,
        breed: breed.trim(),
        sex,
        birthDate: formatDateToIso(birthDate),
        subdivisionId,
        photoUrl: photoUrl.trim() || undefined,
        notes: notes.trim() || undefined,
      }).unwrap();

      Alert.alert("Succes", "Animalul a fost creat.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      const message = extractErrorMessage(error, "Crearea animalului a eșuat.");
      Alert.alert("Eroare", message);
    }
  };

  return (
    <Screen>
      <FormScreen>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Animal nou</Text>
            <Text style={styles.subtitle}>{farm?.name ?? "Ferma ta"}</Text>
          </View>
        </View>

        {!isSubdivisionsLoading && !hasSubdivisions ? (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Nu există subdiviziuni active. Activează sau creează o
              subdiviziune înainte de a adăuga animale.
            </Text>
          </View>
        ) : null}

        <View style={styles.row2}>
          <View style={styles.col}>
            <AppInput
              label="Cod animal *"
              value={code}
              onChangeText={setCode}
              placeholder="BOV-0042"
              autoCapitalize="characters"
            />
          </View>
          <View style={styles.col}>
            <AppInput
              label="Nume"
              value={name}
              onChangeText={setName}
              placeholder="Brândușa"
            />
          </View>
        </View>

        <SelectField
          label="Specie *"
          value={species}
          options={ANIMAL_SPECIES_OPTIONS}
          onChange={(value) => setSpecies(value as AnimalSpecies)}
          placeholder="Selectează specia"
        />

        <AppInput
          label="Rasă *"
          value={breed}
          onChangeText={setBreed}
          placeholder="Bălțată Românească"
        />

        <View style={styles.row2}>
          <View style={styles.col}>
            <SelectField
              label="Sex *"
              value={sex}
              options={ANIMAL_SEX_OPTIONS}
              onChange={(value) => setSex(value as AnimalSex)}
              placeholder="Selectează sexul"
            />
          </View>
          <View style={styles.col}>
            <DateField
              label="Data nașterii *"
              value={birthDate}
              onChange={setBirthDate}
              maximumDate={new Date()}
            />
          </View>
        </View>

        <SelectField
          label="Subdiviziune *"
          value={subdivisionId}
          options={subdivisionOptions}
          onChange={setSubdivisionId}
          placeholder="Selectează sectorul"
        />

        <AppInput
          label="Poză URL"
          value={photoUrl}
          onChangeText={setPhotoUrl}
          placeholder="https://..."
          autoCapitalize="none"
          keyboardType="url"
        />

        <View style={styles.notesGroup}>
          <Text style={styles.notesLabel}>Descriere</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Observații utile despre animal"
            placeholderTextColor={colors.muted}
            multiline
            textAlignVertical="top"
            style={styles.notesInput}
          />
        </View>

        <Text style={styles.hint}>
          Câmpurile marcate cu * sunt obligatorii.
        </Text>

        <AppButton
          title={isLoading ? "Se creează..." : "Creează animal"}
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

  warningBox: {
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 12,
    padding: 12,
  },
  warningText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    lineHeight: 19,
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

  hint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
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
