import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

import {
  useGetMyFarmQuery,
  useUpdateFarmMutation,
} from "../../features/farms/farmApi";

export function EditFarmScreen({ navigation }: any) {
  const { data: farm, isLoading: isFarmLoading } = useGetMyFarmQuery();
  const [updateFarm, { isLoading }] = useUpdateFarmMutation();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [areaHa, setAreaHa] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (!farm) return;

    setName(farm.name ?? "");
    setAddress(farm.address ?? "");
    setAreaHa(farm.areaHa !== null ? String(farm.areaHa) : "");
    setDescription(farm.description ?? "");
  }, [farm]);

  if (isFarmLoading || !farm) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Se încarcă datele fermei...</Text>
        </FormScreen>
      </Screen>
    );
  }

  const isDirty =
    name !== farm.name ||
    address !== farm.address ||
    areaHa !== (farm.areaHa !== null ? String(farm.areaHa) : "") ||
    description !== (farm.description ?? "");

  const canSubmit =
    isDirty && name.trim().length > 0 && address.trim().length > 0;

  const onSubmit = async () => {
    if (!canSubmit) return;

    try {
      await updateFarm({
        name: name.trim(),
        address: address.trim(),
        areaHa: areaHa.trim()
          ? parseFloat(areaHa.replace(",", "."))
          : undefined,
        description: description.trim() ? description.trim() : undefined,
      }).unwrap();

      Alert.alert("Succes", "Datele fermei au fost actualizate.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      let message = "Actualizarea fermei a eșuat. Încearcă din nou.";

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
            <Text style={styles.title}>Editează ferma</Text>
            <Text style={styles.subtitle}>Modifică detaliile fermei tale</Text>
          </View>
        </View>

        <AppInput
          label="Numele fermei *"
          value={name}
          onChangeText={setName}
          placeholder="ex: Ferma Codru"
        />

        <AppInput
          label="Locație / Adresă *"
          value={address}
          onChangeText={setAddress}
          placeholder="s. Codru, r. Ialoveni"
          leftIcon="map-marker-outline"
        />

        <AppInput
          label="Suprafață (ha, opțional)"
          value={areaHa}
          onChangeText={setAreaHa}
          placeholder="ex: 45.5"
          keyboardType="decimal-pad"
        />

        <AppInput
          label="Descriere (opțional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Fermă mixtă cu bovine și ovine..."
          multiline
          numberOfLines={3}
        />

        <AppButton
          title={isLoading ? "Se salvează..." : "Salvează modificările"}
          onPress={onSubmit}
          disabled={!canSubmit || isLoading}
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
