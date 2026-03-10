import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

export function CreateFarmScreen({ navigation }: any) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [areaHa, setAreaHa] = useState("");
  const [description, setDescription] = useState("");

  const canSubmit = name.trim().length > 0 && address.trim().length > 0;

  const onSubmit = async () => {
    // await createFarm({ name, address, areaHa: areaHa ? parseFloat(areaHa) : undefined, description }).unwrap()
    // navigation.replace("CreateSubdivision") — dacă e onboarding
    // sau navigation.goBack() — dacă e din setări
  };

  return (
    <Screen>
      <FormScreen>
        {/* Header */}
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
          label="Locație / Adresă"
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

        <AppButton title="Continuă" onPress={onSubmit} disabled={!canSubmit} />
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
});
