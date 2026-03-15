import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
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
import { uploadAnimalImage } from "../../features/animals/animalImageUpload";
import { pickAnimalImageFromLibrary } from "../../features/animals/animalImagePicker";
import type {
  AnimalSex,
  AnimalSpecies,
} from "../../features/animals/animalTypes";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";
import { useGetMeQuery } from "../../features/auth/authApi";
import { colors } from "../../theme/colors";

export function CreateAnimalScreen({ navigation }: any) {
  const { data: farm } = useGetMyFarmQuery();
  const { data: me } = useGetMeQuery();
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
  const [isUploadingImage, setIsUploadingImage] = useState(false);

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

  const isEmployee = me?.role === "EMPLOYEE";
  const employeeSubdivisionId = me?.subdivisionId ?? null;

  useEffect(() => {
    if (!isEmployee) return;
    if (!employeeSubdivisionId) return;

    setSubdivisionId((prev) => prev ?? employeeSubdivisionId);
  }, [isEmployee, employeeSubdivisionId]);

  const hasSubdivisions = isEmployee
    ? Boolean(employeeSubdivisionId)
    : subdivisionOptions.length > 0;

  const canSubmit = canSubmitAnimalForm({
    code,
    species,
    breed,
    sex,
    birthDate,
    subdivisionId,
    hasSubdivisions,
    isLoading: isLoading || isUploadingImage,
  });

  const handlePickImage = async () => {
    try {
      const uri = await pickAnimalImageFromLibrary({
        quality: 0.8,
      });

      if (!uri) {
        return;
      }

      const normalizedCode = code.trim().toUpperCase() || "animal";

      setIsUploadingImage(true);

      const uploadedUrl = await uploadAnimalImage({
        uri,
        animalCode: normalizedCode,
      });

      setPhotoUrl(uploadedUrl);
      Alert.alert("Succes", "Imaginea a fost încărcată.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Imaginea nu a putut fi încărcată.";
      Alert.alert("Eroare", message);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setPhotoUrl("");
  };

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
              {isEmployee
                ? "Contul tău nu are o subdiviziune activă asignată. Contactează proprietarul fermei."
                : "Nu există subdiviziuni active. Activează sau creează o subdiviziune înainte de a adăuga animale."}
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

        {isEmployee ? (
          <AppInput
            label="Subdiviziune *"
            value={me?.subdivision?.name ?? "Nespecificată"}
            editable={false}
          />
        ) : (
          <SelectField
            label="Subdiviziune *"
            value={subdivisionId}
            options={subdivisionOptions}
            onChange={setSubdivisionId}
            placeholder="Selectează sectorul"
          />
        )}

        <View style={styles.photoGroup}>
          <Text style={styles.photoLabel}>Poză animal</Text>
          <Text style={styles.photoHint}>
            Alege o poză din galerie. O poți schimba sau elimina înainte de
            salvare.
          </Text>

          {photoUrl ? (
            <View style={styles.photoCard}>
              <Image source={{ uri: photoUrl }} style={styles.photoPreview} />
              <View style={styles.photoActions}>
                <Pressable
                  style={({ pressed }) => [
                    styles.secondaryPhotoBtn,
                    pressed && styles.secondaryPhotoBtnPressed,
                  ]}
                  onPress={handlePickImage}
                  disabled={isUploadingImage}
                >
                  <Text style={styles.secondaryPhotoBtnText}>Schimbă poza</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.removePhotoBtn,
                    pressed && styles.removePhotoBtnPressed,
                  ]}
                  onPress={handleRemoveImage}
                  disabled={isUploadingImage}
                >
                  <Text style={styles.removePhotoBtnText}>Elimină</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              style={({ pressed }) => [
                styles.uploadBox,
                pressed && styles.uploadBoxPressed,
              ]}
              onPress={handlePickImage}
              disabled={isUploadingImage}
            >
              <Text style={styles.uploadTitle}>
                {isUploadingImage ? "Se încarcă imaginea..." : "Adaugă poză"}
              </Text>
              <Text style={styles.uploadSubtitle}>
                Selectează o imagine din galerie pentru acest animal.
              </Text>
            </Pressable>
          )}
        </View>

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
          title={
            isUploadingImage
              ? "Se încarcă poza..."
              : isLoading
                ? "Se creează..."
                : "Creează animal"
          }
          disabled={!canSubmit || isUploadingImage}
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

  photoGroup: {
    gap: 6,
  },
  photoLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  photoHint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  uploadBox: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  uploadBoxPressed: {
    opacity: 0.84,
  },
  uploadTitle: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  uploadSubtitle: {
    marginTop: 4,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  photoCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    padding: 12,
    gap: 12,
  },
  photoPreview: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    backgroundColor: colors.border,
  },
  photoActions: {
    flexDirection: "row",
    gap: 10,
  },
  secondaryPhotoBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryPhotoBtnPressed: {
    backgroundColor: colors.border,
  },
  secondaryPhotoBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },
  removePhotoBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F2C6C5",
    backgroundColor: "#FFF6F5",
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  removePhotoBtnPressed: {
    opacity: 0.82,
  },
  removePhotoBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.danger,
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
