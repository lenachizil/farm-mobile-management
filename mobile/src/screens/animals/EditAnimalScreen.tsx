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
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppButton } from "../../components/ui/AppButton";
import { AppInput } from "../../components/ui/AppInput";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { useGetMeQuery } from "../../features/auth/authApi";
import {
  ANIMAL_SEX_OPTIONS,
  ANIMAL_SPECIES_OPTIONS,
  ANIMAL_STATUS_OPTIONS,
  formatDateToIso,
  parseDate,
} from "../../features/animals/animalDisplay";
import { extractErrorMessage } from "../../features/animals/animalFormHelpers";
import {
  useArchiveAnimalMutation,
  useGetAnimalByIdQuery,
  useUpdateAnimalMutation,
} from "../../features/animals/animalApi";
import {
  deleteAnimalImageByUrl,
  uploadAnimalImage,
} from "../../features/animals/animalImageUpload";
import { pickAnimalImageFromLibrary } from "../../features/animals/animalImagePicker";
import type {
  AnimalSex,
  AnimalSpecies,
  AnimalStatus,
} from "../../features/animals/animalTypes";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";
import { colors } from "../../theme/colors";

export function EditAnimalScreen({ navigation, route }: any) {
  const { animalId } = route.params;
  const { data: me } = useGetMeQuery();

  const {
    data: animal,
    isLoading: isAnimalLoading,
    isError,
  } = useGetAnimalByIdQuery(animalId);

  const [updateAnimal, { isLoading }] = useUpdateAnimalMutation();
  const [archiveAnimal, { isLoading: isArchiving }] =
    useArchiveAnimalMutation();

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<AnimalSpecies | null>(null);
  const [breed, setBreed] = useState("");
  const [sex, setSex] = useState<AnimalSex | null>(null);
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [subdivisionId, setSubdivisionId] = useState<string | null>(null);
  const [status, setStatus] =
    useState<Exclude<AnimalStatus, "ARCHIVED">>("ACTIVE");
  const [notes, setNotes] = useState("");

  const [currentPhotoUrl, setCurrentPhotoUrl] = useState<string | null>(null);
  const [pickedImageUri, setPickedImageUri] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const { data: subdivisions = [], isLoading: isSubdivisionsLoading } =
    useGetMySubdivisionsQuery(undefined, {
      refetchOnMountOrArgChange: true,
    });

  useEffect(() => {
    if (!animal) {
      return;
    }

    setCode(animal.code);
    setName(animal.name ?? "");
    setSpecies(animal.species);
    setBreed(animal.breed);
    setSex(animal.sex);
    setBirthDate(parseDate(animal.birthDate));
    setSubdivisionId(animal.subdivisionId);
    setStatus(animal.status === "ARCHIVED" ? "ACTIVE" : animal.status);
    setNotes(animal.notes ?? "");

    setCurrentPhotoUrl(animal.photoUrl ?? null);
    setPickedImageUri(null);
    setRemovePhoto(false);
  }, [animal]);

  const subdivisionOptions = useMemo(
    () =>
      subdivisions.map((subdivision) => ({
        id: subdivision.id,
        label: subdivision.isActive
          ? subdivision.name
          : `${subdivision.name} · inactiv`,
      })),
    [subdivisions],
  );

  const isEmployee = me?.role === "EMPLOYEE";
  const employeeSubdivisionId = me?.subdivisionId ?? null;

  useEffect(() => {
    if (!isEmployee || !employeeSubdivisionId) {
      return;
    }

    setSubdivisionId(employeeSubdivisionId);
  }, [isEmployee, employeeSubdivisionId]);

  const previewImageUri = removePhoto
    ? null
    : pickedImageUri || currentPhotoUrl || null;

  const pickImage = async () => {
    const uri = await pickAnimalImageFromLibrary({
      quality: 0.8,
    });

    if (!uri) {
      return;
    }

    setPickedImageUri(uri);
    setRemovePhoto(false);
  };

  const handleRemoveImage = () => {
    setPickedImageUri(null);
    setRemovePhoto(true);
  };

  if (isAnimalLoading || isSubdivisionsLoading) {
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

  const hasSubdivisions = isEmployee
    ? Boolean(employeeSubdivisionId)
    : subdivisionOptions.length > 0;
  const normalizedBirthDate = birthDate ? formatDateToIso(birthDate) : null;
  const initialBirthDate = animal.birthDate.slice(0, 10);

  const originalPhotoUrl = animal.photoUrl ?? null;
  const finalPhotoState = removePhoto
    ? null
    : pickedImageUri
      ? "__NEW_LOCAL_IMAGE__"
      : currentPhotoUrl;

  const isDirty =
    code.trim().toUpperCase() !== animal.code ||
    (name.trim() || "") !== (animal.name ?? "") ||
    species !== animal.species ||
    breed.trim() !== animal.breed ||
    sex !== animal.sex ||
    normalizedBirthDate !== initialBirthDate ||
    (isEmployee ? false : subdivisionId !== animal.subdivisionId) ||
    status !== animal.status ||
    (notes.trim() || "") !== (animal.notes ?? "") ||
    finalPhotoState !== originalPhotoUrl;

  const canSubmit =
    isDirty &&
    code.trim().length > 0 &&
    species !== null &&
    breed.trim().length > 0 &&
    sex !== null &&
    birthDate !== null &&
    (isEmployee ? Boolean(employeeSubdivisionId) : subdivisionId !== null) &&
    hasSubdivisions &&
    !isLoading &&
    !isUploadingImage;

  const canArchive =
    me?.role === "OWNER" && animal.status !== "ARCHIVED" && !isArchiving;

  const onSubmit = async () => {
    if (!canSubmit || !species || !sex || !birthDate || !subdivisionId) {
      return;
    }

    try {
      let finalPhotoUrl: string | undefined;
      const previousPhotoUrl = animal.photoUrl ?? null;

      if (removePhoto) {
        finalPhotoUrl = "";
      } else if (pickedImageUri) {
        setIsUploadingImage(true);
        finalPhotoUrl = await uploadAnimalImage({
          uri: pickedImageUri,
          animalCode: code.trim().toUpperCase(),
        });
        setIsUploadingImage(false);
      } else {
        finalPhotoUrl = currentPhotoUrl ?? undefined;
      }

      const nextSubdivisionId = isEmployee ? employeeSubdivisionId : subdivisionId;

      if (!nextSubdivisionId) {
        Alert.alert(
          "Eroare",
          "Contul tău nu are o subdiviziune activă asignată.",
        );
        return;
      }

      await updateAnimal({
        id: animal.id,
        code: code.trim().toUpperCase(),
        name: name.trim() || undefined,
        species,
        breed: breed.trim(),
        sex,
        birthDate: formatDateToIso(birthDate),
        subdivisionId: nextSubdivisionId,
        status,
        photoUrl: finalPhotoUrl,
        notes: notes.trim() || undefined,
      }).unwrap();

      const shouldDeletePreviousPhoto =
        !!previousPhotoUrl &&
        (removePhoto ||
          (pickedImageUri !== null && finalPhotoUrl !== previousPhotoUrl));

      if (shouldDeletePreviousPhoto && previousPhotoUrl) {
        try {
          await deleteAnimalImageByUrl(previousPhotoUrl);
        } catch {
          // Ignore storage cleanup failures, DB state is already consistent.
        }
      }

      Alert.alert("Succes", "Animalul a fost actualizat.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      setIsUploadingImage(false);
      const message = extractErrorMessage(
        error,
        "Actualizarea animalului a eșuat.",
      );
      Alert.alert("Eroare", message);
    }
  };

  const onArchive = () => {
    if (!canArchive) {
      return;
    }

    Alert.alert(
      "Arhivează animalul",
      "Animalul va fi scos din lista activă. Poți continua?",
      [
        { text: "Anulează", style: "cancel" },
        {
          text: isArchiving ? "Se arhivează..." : "Arhivează",
          style: "destructive",
          onPress: async () => {
            try {
              await archiveAnimal(animal.id).unwrap();
              Alert.alert("Succes", "Animalul a fost arhivat.", [
                {
                  text: "OK",
                  onPress: () => navigation.navigate("AnimalsList"),
                },
              ]);
            } catch (error: any) {
              const message = extractErrorMessage(
                error,
                "Arhivarea animalului a eșuat.",
              );
              Alert.alert("Eroare", message);
            }
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <FormScreen>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Editează animalul</Text>
            <Text style={styles.subtitle}>{animal.name ?? animal.code}</Text>
          </View>
        </View>

        {!hasSubdivisions ? (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Nu există subdiviziuni disponibile. Creează sau reactivează o
              subdiviziune pentru a putea salva modificările.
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

        <SelectField
          label="Stare"
          value={status}
          options={ANIMAL_STATUS_OPTIONS}
          onChange={(value) =>
            setStatus(value as Exclude<AnimalStatus, "ARCHIVED">)
          }
          placeholder="Selectează starea"
        />

        <View style={styles.photoGroup}>
          <Text style={styles.photoLabel}>Poză animal</Text>
          <Text style={styles.photoHint}>
            Alege o poză din galerie. O poți schimba sau șterge înainte de
            salvare.
          </Text>

          {previewImageUri ? (
            <View style={styles.photoCard}>
              <Image source={{ uri: previewImageUri }} style={styles.photo} />
            </View>
          ) : (
            <View style={[styles.photoCard, styles.photoPlaceholder]}>
              <MaterialCommunityIcons
                name="image-outline"
                size={28}
                color={colors.inkPale}
              />
              <Text style={styles.photoPlaceholderText}>Fără imagine</Text>
            </View>
          )}

          <View style={styles.photoActions}>
            <Pressable
              style={({ pressed }) => [
                styles.photoActionButton,
                pressed && styles.photoActionButtonPressed,
              ]}
              onPress={pickImage}
            >
              <MaterialCommunityIcons
                name="image-plus-outline"
                size={18}
                color={colors.sageDark}
              />
              <Text style={styles.photoActionText}>
                {previewImageUri ? "Schimbă imaginea" : "Alege imagine"}
              </Text>
            </Pressable>

            {previewImageUri ? (
              <Pressable
                style={({ pressed }) => [
                  styles.photoRemoveButton,
                  pressed && styles.photoRemoveButtonPressed,
                ]}
                onPress={handleRemoveImage}
              >
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={18}
                  color={colors.danger}
                />
                <Text style={styles.photoRemoveText}>Șterge imaginea</Text>
              </Pressable>
            ) : null}
          </View>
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

        <AppButton
          title={
            isUploadingImage
              ? "Se încarcă imaginea..."
              : isLoading
                ? "Se salvează..."
                : "Salvează modificările"
          }
          onPress={onSubmit}
          disabled={!canSubmit}
        />

        {me?.role === "OWNER" ? (
          <Pressable
            style={({ pressed }) => [
              styles.archiveBtn,
              pressed && canArchive && styles.archiveBtnPressed,
              !canArchive && styles.archiveBtnDisabled,
            ]}
            onPress={onArchive}
            disabled={!canArchive}
          >
            <Text style={styles.archiveBtnText}>
              {isArchiving ? "Se arhivează..." : "Arhivează animalul"}
            </Text>
          </Pressable>
        ) : null}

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
    gap: 8,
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
  photoCard: {
    height: 180,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  photoPlaceholder: {
    gap: 8,
  },
  photoPlaceholderText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkPale,
  },
  photoActions: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  photoActionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photoActionButtonPressed: {
    backgroundColor: colors.border,
  },
  photoActionText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },
  photoRemoveButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#FFF4F3",
    borderWidth: 1,
    borderColor: "#E7B4B1",
  },
  photoRemoveButtonPressed: {
    opacity: 0.86,
  },
  photoRemoveText: {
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

  archiveBtn: {
    marginTop: -4,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E7B4B1",
    backgroundColor: "#FFF4F3",
    alignItems: "center",
    justifyContent: "center",
  },
  archiveBtnPressed: {
    opacity: 0.86,
  },
  archiveBtnDisabled: {
    opacity: 0.55,
  },
  archiveBtnText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.danger,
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