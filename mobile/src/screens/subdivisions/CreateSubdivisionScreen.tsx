import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { SubdivisionTypePicker } from "../../components/ui/SubdivisionTypePicker";
import { colors } from "../../theme/colors";

import { useCreateSubdivisionMutation } from "../../features/subdivisions/subdivisionApi";
import { useGetMyFarmQuery } from "../../features/farms/farmApi";
import type { SubdivisionType } from "../../features/subdivisions/subdivisionTypes";

export function CreateSubdivisionScreen({ navigation }: any) {
  const { data: farm } = useGetMyFarmQuery();
  const [createSubdivision, { isLoading }] = useCreateSubdivisionMutation();

  const [name, setName] = useState("");
  const [type, setType] = useState<SubdivisionType | null>(null);

  const canSubmit = name.trim().length > 0 && type !== null && !isLoading;

  const onSubmit = async () => {
    if (!canSubmit || !type) return;

    try {
      await createSubdivision({
        name: name.trim(),
        type,
      }).unwrap();
      Alert.alert("Succes", "Subdiviziunea a fost creată.", [
        {
          text: "OK",
          onPress: () => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.replace("HomeOwner");
            }
          },
        },
      ]);
    } catch (error: any) {
      let message = "Crearea subdiviziunii a eșuat.";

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
            <Text style={styles.title}>Sector nou</Text>
            <Text style={styles.subtitle}>{farm?.name ?? "Ferma ta"}</Text>
          </View>
        </View>

        <AppInput
          label="Numele sectorului *"
          value={name}
          onChangeText={setName}
          placeholder="ex: Sector A – Bovine"
        />

        <SubdivisionTypePicker value={type} onChange={setType} required />

        <AppButton
          title={isLoading ? "Se creează..." : "Creează sectorul"}
          onPress={onSubmit}
          disabled={!canSubmit}
        />

        <View style={styles.bottomLine}>
          <Pressable
            onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.replace("HomeOwner");
              }
            }}
          >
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
