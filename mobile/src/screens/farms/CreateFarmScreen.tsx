import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

import { useCreateFarmMutation } from "../../features/farms/farmApi";
import { useGetMeQuery } from "../../features/auth/authApi";
import { setUser } from "../../features/auth/authSlice";
import { mapMeToAuthUser } from "../../features/auth/authMappers";
import { useAppDispatch } from "../../store/hooks";

export function CreateFarmScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const [createFarm, { isLoading }] = useCreateFarmMutation();
  const { refetch } = useGetMeQuery();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [areaHa, setAreaHa] = useState("");
  const [description, setDescription] = useState("");

  const canSubmit = name.trim().length > 0 && address.trim().length > 0;

  const onSubmit = async () => {
    if (!canSubmit) return;

    try {
      await createFarm({
        name: name.trim(),
        address: address.trim(),
        areaHa: areaHa.trim()
          ? parseFloat(areaHa.replace(",", "."))
          : undefined,
        description: description.trim() ? description.trim() : undefined,
      }).unwrap();

      const refreshed = await refetch();
      const me = refreshed.data;

      if (me) {
        dispatch(setUser(mapMeToAuthUser(me)));
      }

      Alert.alert("Succes", "Ferma a fost creată cu succes.");
    } catch (error: any) {
      let message = "Crearea fermei a eșuat. Încearcă din nou.";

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
            <Text style={styles.title}>Creează ferma ta</Text>
            <Text style={styles.subtitle}>
              Completează detaliile de bază ale fermei
            </Text>
          </View>
        </View>

        <AppInput
          label="Numele fermei *"
          value={name}
          onChangeText={setName}
          placeholder="ex: Ferma Codru"
        />

        <AppInput
          label="Descriere (opțional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Fermă mixtă cu bovine și ovine..."
          multiline
          numberOfLines={3}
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

        <AppButton
          title={isLoading ? "Se creează..." : "Continuă"}
          onPress={onSubmit}
          disabled={!canSubmit || isLoading}
        />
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
});
