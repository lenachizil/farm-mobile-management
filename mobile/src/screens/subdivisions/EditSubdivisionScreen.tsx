import React, { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { SubdivisionTypePicker } from "../../components/ui/SubdivisionTypePicker";
import { colors } from "../../theme/colors";

import {
  useGetMySubdivisionByIdQuery,
  useUpdateSubdivisionMutation,
} from "../../features/subdivisions/subdivisionApi";
import type { SubdivisionType } from "../../features/subdivisions/subdivisionTypes";

export function EditSubdivisionScreen({ navigation, route }: any) {
  const { subdivisionId } = route.params;

  const {
    data: sub,
    isLoading: isSubdivisionLoading,
    isError,
  } = useGetMySubdivisionByIdQuery(subdivisionId);

  const [updateSubdivision, { isLoading }] = useUpdateSubdivisionMutation();

  const [name, setName] = useState("");
  const [type, setType] = useState<SubdivisionType>("BARN");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!sub) return;

    setName(sub.name);
    setType(sub.type);
    setIsActive(sub.isActive);
  }, [sub]);

  if (isSubdivisionLoading) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Se încarcă datele sectorului...</Text>
        </FormScreen>
      </Screen>
    );
  }

  if (isError || !sub) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Sectorul nu a putut fi încărcat.</Text>

          <View style={styles.bottomLine}>
            <Pressable onPress={() => navigation.goBack()}>
              <Text style={styles.bottomLink}>Înapoi</Text>
            </Pressable>
          </View>
        </FormScreen>
      </Screen>
    );
  }

  const isDirty =
    name !== sub.name || type !== sub.type || isActive !== sub.isActive;

  const canSubmit = isDirty && name.trim().length > 0 && !isLoading;

  const onSubmit = async () => {
    if (!canSubmit) return;

    try {
      await updateSubdivision({
        id: subdivisionId,
        name: name.trim(),
        type,
        isActive,
      }).unwrap();

      Alert.alert("Succes", "Sectorul a fost actualizat.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      let message = "Actualizarea sectorului a eșuat. Încearcă din nou.";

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
            <Text style={styles.title}>Editează sectorul</Text>
            <Text style={styles.subtitle}>{sub.name}</Text>
          </View>
        </View>

        <AppInput
          label="Numele sectorului"
          value={name}
          onChangeText={setName}
          placeholder="ex: Sector A – Bovine"
        />

        <SubdivisionTypePicker value={type} onChange={setType} />

        <View style={styles.toggleCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleLabel}>Sector activ</Text>
            <Text style={styles.toggleHint}>
              Dezactivarea ascunde sectorul din rapoarte
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: colors.border, true: colors.sage }}
            thumbColor={colors.warmWhite}
          />
        </View>

        <AppButton
          title={isLoading ? "Se salvează..." : "Salvează modificările"}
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
  toggleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  toggleLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.ink,
  },
  toggleHint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.inkSoft,
    marginTop: 2,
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