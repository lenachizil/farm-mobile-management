import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

// --- Mock data (înlocuiește cu date reale când conectezi backend-ul) ---
const MOCK_FARM = {
  name: "Ferma Codru",
  address: "s. Codru, r. Ialoveni",
  areaHa: "45.5",
  description: "Fermă mixtă cu bovine și ovine",
};

export function EditFarmScreen({ navigation }: any) {
  const [name, setName] = useState(MOCK_FARM.name);
  const [address, setAddress] = useState(MOCK_FARM.address);
  const [areaHa, setAreaHa] = useState(MOCK_FARM.areaHa);
  const [description, setDescription] = useState(MOCK_FARM.description);

  const isDirty =
    name !== MOCK_FARM.name ||
    address !== MOCK_FARM.address ||
    areaHa !== MOCK_FARM.areaHa ||
    description !== MOCK_FARM.description;

  const canSubmit =
    isDirty && name.trim().length > 0 && address.trim().length > 0;

  const onSubmit = async () => {
    // await updateFarm({
    //   name,
    //   address,
    //   areaHa: areaHa ? parseFloat(areaHa) : undefined,
    //   description,
    // }).unwrap()
    navigation.goBack();
  };

  return (
    <Screen>
      <FormScreen>
        {/* Header */}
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
          title="Salvează modificările"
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
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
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
