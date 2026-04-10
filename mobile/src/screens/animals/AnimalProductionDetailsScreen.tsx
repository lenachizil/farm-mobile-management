import React from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { InfoRow } from "../../components/ui/InfoRow";
import { useGetMeQuery } from "../../features/auth/authApi";
import {
  useDeleteAnimalProductionMutation,
  useGetAnimalProductionByIdQuery,
} from "../../features/animals/animalApi";
import {
  ANIMAL_PRODUCTION_TYPE_ICONS,
  ANIMAL_PRODUCTION_TYPE_LABELS,
  formatAnimalProductionDate,
} from "../../features/animals/animalProductionDisplay";
import { extractErrorMessage } from "../../features/animals/animalFormHelpers";
import { colors } from "../../theme/colors";

export function AnimalProductionDetailsScreen({ navigation, route }: any) {
  const { productionId } = route.params;
  const { data: me } = useGetMeQuery();
  const { data: production, isLoading, isError } = useGetAnimalProductionByIdQuery(productionId);
  const [deleteAnimalProduction, { isLoading: isDeleting }] =
    useDeleteAnimalProductionMutation();

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Se încarcă producția...</Text>
        </View>
      </Screen>
    );
  }

  if (isError || !production) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>
            Producția nu a putut fi încărcată.
          </Text>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Înapoi</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const onDelete = () => {
    if (me?.role !== "OWNER" || isDeleting) {
      return;
    }

    Alert.alert("Șterge producția", "Această acțiune nu poate fi anulată.", [
      { text: "Anulează", style: "cancel" },
      {
        text: isDeleting ? "Se șterge..." : "Șterge",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteAnimalProduction(production.id).unwrap();
            Alert.alert("Succes", "Producția a fost ștearsă.", [
              {
                text: "OK",
                onPress: () =>
                  navigation.navigate("AnimalDetails", {
                    animalId: production.animal.id,
                  }),
              },
            ]);
          } catch (error: any) {
            const message = extractErrorMessage(
              error,
              "Ștergerea producției a eșuat.",
            );
            Alert.alert("Eroare", message);
          }
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerCard}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons
              name={ANIMAL_PRODUCTION_TYPE_ICONS[production.metricType]}
              size={22}
              color={colors.sageDark}
            />
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.title}>{production.quantity} {production.unit}</Text>
            <Text style={styles.subtitle}>
              {ANIMAL_PRODUCTION_TYPE_LABELS[production.metricType]}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.infoRowWrap}>
            <InfoRow
              label="Animal"
              value={production.animal.name ?? production.animal.code}
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRowWrap}>
            <InfoRow label="Data" value={formatAnimalProductionDate(production.eventDate)} />
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRowWrap}>
            <InfoRow label="Unitate" value={production.unit} />
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRowWrap}>
            <InfoRow
              label="Adăugat de"
              value={`${production.createdBy.firstName} ${production.createdBy.lastName}`}
            />
          </View>
        </View>

        {production.notes ? (
          <View style={styles.notesCard}>
            <Text style={styles.notesLabel}>Observații</Text>
            <Text style={styles.notesValue}>{production.notes}</Text>
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [
            styles.editBtn,
            pressed && styles.editBtnPressed,
          ]}
          onPress={() =>
            navigation.navigate("EditAnimalProduction", { productionId: production.id })
          }
        >
          <MaterialCommunityIcons
            name="pencil-outline"
            size={18}
            color={colors.sageDark}
          />
          <Text style={styles.editBtnText}>Editează producția</Text>
        </Pressable>

        {me?.role === "OWNER" ? (
          <Pressable
            style={({ pressed }) => [
              styles.deleteBtn,
              pressed && !isDeleting && styles.deleteBtnPressed,
              isDeleting && styles.deleteBtnDisabled,
            ]}
            onPress={onDelete}
            disabled={isDeleting}
          >
            <Text style={styles.deleteBtnText}>
              {isDeleting ? "Se șterge..." : "Șterge producția"}
            </Text>
          </Pressable>
        ) : null}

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
    paddingTop: 24,
    paddingBottom: 40,
    gap: 14,
  },
  headerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.border,
    borderRadius: 16,
    padding: 16,
  },
  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: colors.warmWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  headerInfo: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: "Fraunces_300Light",
    fontSize: 24,
    color: colors.ink,
    lineHeight: 30,
  },
  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
  card: {
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 16,
  },
  infoRowWrap: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  notesCard: {
    borderRadius: 16,
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  notesLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: colors.inkPale,
  },
  notesValue: {
    marginTop: 8,
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSoft,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.warmWhite,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 15,
  },
  editBtnPressed: {
    backgroundColor: colors.border,
  },
  editBtnText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 15,
    color: colors.sageDark,
  },
  deleteBtn: {
    marginTop: -4,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E7B4B1",
    backgroundColor: "#FFF4F3",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtnPressed: {
    opacity: 0.86,
  },
  deleteBtnDisabled: {
    opacity: 0.6,
  },
  deleteBtnText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 14,
    color: colors.danger,
  },
  bottomLine: {
    marginTop: 6,
    alignItems: "center",
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});
