import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";
import { useLazyGetAnimalByQrQuery } from "../../features/animals/animalApi";
import type { AnimalsStackParamList } from "../../navigation/stacks/AnimalsStack";

type Props = NativeStackScreenProps<AnimalsStackParamList, "ScanAnimalQr">;

export function ScanAnimalQrScreen({ navigation }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  const [triggerGetAnimalByQr, { isFetching }] = useLazyGetAnimalByQrQuery();

  const handleScan = async ({ data }: { data: string }) => {
    if (scanned || isFetching) {
      return;
    }

    setScanned(true);

    try {
      const animal = await triggerGetAnimalByQr(data).unwrap();

      navigation.replace("AnimalDetails", { animalId: animal.id });
    } catch {
      Alert.alert(
        "Cod invalid",
        "Animalul pentru acest cod QR nu a fost găsit.",
        [
          {
            text: "Scanează din nou",
            onPress: () => setScanned(false),
          },
          {
            text: "Înapoi",
            onPress: () => navigation.goBack(),
            style: "cancel",
          },
        ],
      );
    }
  };

  if (!permission) {
    return (
      <Screen>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.sage} />
          <Text style={styles.infoText}>Se verifică permisiunea camerei...</Text>
        </View>
      </Screen>
    );
  }

  if (!permission.granted) {
    return (
      <Screen>
        <View style={styles.centered}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons
              name="camera-outline"
              size={28}
              color={colors.sageDark}
            />
          </View>

          <Text style={styles.title}>Acces la cameră</Text>
          <Text style={styles.infoText}>
            Pentru scanarea codurilor QR este necesar accesul la cameră.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.primaryBtnPressed,
            ]}
            onPress={requestPermission}
          >
            <Text style={styles.primaryBtnText}>Permite accesul</Text>
          </Pressable>

          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen edges={["top", "left", "right", "bottom"]}>
      <View style={styles.container}>
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          onBarcodeScanned={handleScan}
        />

        <View style={styles.overlay}>
          <View style={styles.topBar}>
            <Pressable
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
              onPress={() => navigation.goBack()}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={22}
                color={colors.warmWhite}
              />
            </Pressable>
          </View>

          <View style={styles.centerArea}>
            <View style={styles.scanFrame} />
          </View>

          <View style={styles.bottomPanel}>
            <Text style={styles.scanTitle}>Scanează codul QR</Text>
            <Text style={styles.scanSubtitle}>
              Încadrează codul în zona marcată pentru a identifica rapid animalul.
            </Text>

            {isFetching ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.warmWhite} />
                <Text style={styles.loadingLabel}>Se caută animalul...</Text>
              </View>
            ) : null}

            {scanned && !isFetching ? (
              <Pressable
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  pressed && styles.secondaryBtnPressed,
                ]}
                onPress={() => setScanned(false)}
              >
                <Text style={styles.secondaryBtnText}>Scanează din nou</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
  },

  topBar: {
    paddingTop: 18,
    paddingHorizontal: 16,
    flexDirection: "row",
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.34)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonPressed: {
    opacity: 0.8,
  },

  centerArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scanFrame: {
    width: 240,
    height: 240,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: colors.warmWhite,
    backgroundColor: "transparent",
  },

  bottomPanel: {
    paddingHorizontal: 24,
    paddingBottom: 34,
    alignItems: "center",
  },
  scanTitle: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 20,
    color: colors.warmWhite,
    textAlign: "center",
  },
  scanSubtitle: {
    marginTop: 8,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    lineHeight: 20,
    color: "rgba(253, 251, 248, 0.88)",
    textAlign: "center",
  },
  loadingRow: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.warmWhite,
  },

  secondaryBtn: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(253, 251, 248, 0.38)",
    backgroundColor: "rgba(0,0,0,0.24)",
  },
  secondaryBtnPressed: {
    opacity: 0.8,
  },
  secondaryBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.warmWhite,
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 20,
    color: colors.ink,
    textAlign: "center",
  },
  infoText: {
    marginTop: 8,
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
    textAlign: "center",
  },
  primaryBtn: {
    marginTop: 18,
    backgroundColor: colors.sageDark,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  primaryBtnPressed: {
    opacity: 0.86,
  },
  primaryBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.warmWhite,
  },
  bottomLink: {
    marginTop: 16,
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.sageDark,
  },
});