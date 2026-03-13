import React, { useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import QRCode from "react-native-qrcode-svg";
import * as MediaLibrary from "expo-media-library";
import ViewShot, { captureRef } from "react-native-view-shot";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import {
  ANIMAL_SPECIES_LABELS,
  ANIMAL_SEX_LABELS,
} from "../../features/animals/animalDisplay";
import { useGetAnimalByIdQuery } from "../../features/animals/animalApi";
import type { AnimalsStackParamList } from "../../navigation/stacks/AnimalsStack";

type Props = NativeStackScreenProps<AnimalsStackParamList, "AnimalQrScreen">;

export function AnimalQrScreen({ route, navigation }: Props) {
  const { animalId } = route.params;
  const qrRef = useRef<ViewShot>(null);

  const { data: animal, isLoading, isError } = useGetAnimalByIdQuery(animalId);

  const handleSaveQr = async () => {
    try {
      const permission = await MediaLibrary.requestPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permisiune necesară",
          "Permite accesul la galerie pentru a salva codul QR.",
        );
        return;
      }

      if (!qrRef.current) {
        Alert.alert("Eroare", "Codul QR nu este disponibil pentru salvare.");
        return;
      }

      const uri = await captureRef(qrRef, {
        format: "png",
        quality: 1,
      });

      await MediaLibrary.saveToLibraryAsync(uri);

      Alert.alert("Succes", "Codul QR a fost salvat în galerie.");
    } catch {
      Alert.alert("Eroare", "Codul QR nu a putut fi salvat. Încearcă din nou.");
    }
  };

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.sage} />
          <Text style={styles.loadingText}>Se încarcă codul QR...</Text>
        </View>
      </Screen>
    );
  }

  if (isError || !animal) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>
            Codul QR nu a putut fi încărcat.
          </Text>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const displayName = animal.name || animal.code;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Cod QR</Text>
        </View>

        <View style={styles.qrContainer}>
          <ViewShot ref={qrRef} options={{ format: "png", quality: 1 }}>
            <View style={styles.qrCaptureCard}>
              <Text style={styles.qrCaptureTitle}>{displayName}</Text>

              <Text style={styles.qrCaptureMeta}>#{animal.code}</Text>

              <Text style={styles.qrCaptureDetails}>
                {ANIMAL_SPECIES_LABELS[animal.species]} ·{" "}
                {ANIMAL_SEX_LABELS[animal.sex]}
              </Text>

              <View style={styles.qrBox}>
                <QRCode
                  value={animal.qrCodeValue}
                  size={220}
                  color={colors.ink}
                  backgroundColor={colors.warmWhite}
                  quietZone={8}
                />
              </View>
            </View>
          </ViewShot>

          <Pressable
            style={({ pressed }) => [
              styles.saveBtn,
              pressed && styles.saveBtnPressed,
            ]}
            onPress={handleSaveQr}
          >
            <MaterialCommunityIcons
              name="download-outline"
              size={18}
              color={colors.warmWhite}
            />
            <Text style={styles.saveBtnText}>Salvează în galerie</Text>
          </Pressable>
        </View>

        <View style={styles.helperBox}>
          <MaterialCommunityIcons
            name="information-outline"
            size={20}
            color={colors.sage}
          />
          <Text style={styles.helperText}>
            Salvează acest cod QR pentru a-l imprima și atașa pe plăcuța de
            identificare a animalului.
          </Text>
        </View>

        <View style={styles.bottomLine}>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 12,
  },
  loadingText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
    textAlign: "center",
  },

  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  headerTitle: {
    fontFamily: "Fraunces_300Light",
    fontSize: 24,
    color: colors.ink,
    lineHeight: 30,
  },

  qrContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },
  qrCaptureCard: {
    width: 320,
    backgroundColor: colors.warmWhite,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 22,
    alignItems: "center",
  },
  qrCaptureTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 18,
    color: colors.ink,
    textAlign: "center",
  },
  qrCaptureMeta: {
    marginTop: 6,
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
    textAlign: "center",
  },
  qrCaptureDetails: {
    marginTop: 4,
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    textAlign: "center",
  },
  qrBox: {
    marginTop: 18,
    backgroundColor: colors.warmWhite,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  saveBtn: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.sageDark,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  saveBtnPressed: {
    opacity: 0.86,
  },
  saveBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.warmWhite,
  },

  helperBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(131, 168, 117, 0.08)",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(131, 168, 117, 0.2)",
    padding: 14,
  },
  helperText: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
  },

  bottomLine: {
    marginTop: 8,
    alignItems: "center",
  },
  bottomLink: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.sageDark,
  },
});
