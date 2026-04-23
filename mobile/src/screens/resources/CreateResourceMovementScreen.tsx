import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";
import {
  useCreateResourceMovementMutation,
  useGetResourceByIdQuery,
} from "../../features/resources/resourceApi";
import { RESOURCE_MOVEMENT_LABELS } from "../../features/resources/resourceDisplay";
import type { ResourceMovementType } from "../../features/resources/resourceTypes";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";
import { useOfflineSync } from "../../features/sync/OfflineSyncProvider";
import {
  createClientOperationId,
  enqueueOfflineOperation,
  isLikelyNetworkError,
} from "../../features/sync/offlineSync";

export function CreateResourceMovementScreen({ navigation, route }: any) {
  const { resourceId } = route.params;

  const { data: resource } = useGetResourceByIdQuery(resourceId);
  const { data: subdivisions = [] } = useGetMySubdivisionsQuery({
    activeOnly: true,
  });

  const [type, setType] = useState<ResourceMovementType>("OUT");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [subdivisionId, setSubdivisionId] = useState<string>("none");

  const [createMovement, { isLoading }] = useCreateResourceMovementMutation();
  const { isOnline, refreshPendingCount } = useOfflineSync();

  const typeOptions = Object.entries(RESOURCE_MOVEMENT_LABELS).map(
    ([id, label]) => ({
      id,
      label,
    }),
  );

  const subdivisionOptions = [
    { id: "none", label: "Fără subdiviziune" },
    ...subdivisions.map((item) => ({ id: item.id, label: item.name })),
  ];

  const parsedQuantity = Number(quantity.replace(",", "."));

  const canSubmit =
    !Number.isNaN(parsedQuantity) && parsedQuantity > 0 && !isLoading;

  const queueMovement = async (
    payload: {
      type: ResourceMovementType;
      quantity: number;
      reason?: string;
      notes?: string;
      subdivisionId?: string;
      clientOperationId: string;
    },
  ) => {
    await enqueueOfflineOperation({
      operationType: "resource_movement_create",
      endpoint: `/resources/${resourceId}/movements`,
      method: "POST",
      payload,
      clientOperationId: payload.clientOperationId,
    });
    await refreshPendingCount();

    Alert.alert("Salvat offline", "Mișcarea a fost salvată local și va fi sincronizată la reconectare.", [
      {
        text: "OK",
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  const onSubmit = async () => {
    if (!canSubmit) return;

    const clientOperationId = createClientOperationId();
    const payload = {
      type,
      quantity: parsedQuantity,
      reason: reason.trim() || undefined,
      notes: notes.trim() || undefined,
      subdivisionId: subdivisionId === "none" ? undefined : subdivisionId,
      clientOperationId,
    };

    if (!isOnline) {
      await queueMovement(payload);
      return;
    }

    try {
      await createMovement({
        resourceId,
        data: payload,
      }).unwrap();

      Alert.alert("Succes", "Mișcarea de stoc a fost înregistrată.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      if (isLikelyNetworkError(error)) {
        await queueMovement(payload);
        return;
      }

      let message = "Înregistrarea mișcării a eșuat.";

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
        <View>
          <Text style={styles.title}>Mișcare stoc</Text>
          <Text style={styles.subtitle}>{resource?.name ?? "Resursă"}</Text>
        </View>

        <SelectField
          label="Tip mișcare"
          value={type}
          options={typeOptions}
          onChange={(value) => setType(value as ResourceMovementType)}
        />

        <AppInput
          label={type === "ADJUSTMENT" ? "Stoc final" : "Cantitate"}
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="decimal-pad"
          placeholder="0"
        />

        <SelectField
          label="Subdiviziune"
          value={subdivisionId}
          options={subdivisionOptions}
          onChange={setSubdivisionId}
        />

        <AppInput
          label="Motiv"
          value={reason}
          onChangeText={setReason}
          placeholder="Opțional"
        />

        <AppInput
          label="Note"
          value={notes}
          onChangeText={setNotes}
          placeholder="Opțional"
        />

        <AppButton
          title={isLoading ? "Se salvează..." : "Înregistrează mișcarea"}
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
