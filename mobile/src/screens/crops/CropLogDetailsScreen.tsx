import React from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { InfoRow } from "../../components/ui/InfoRow";
import { useGetMeQuery } from "../../features/auth/authApi";
import {
  useDeleteCropLogMutation,
  useGetCropLogByIdQuery,
} from "../../features/crops/cropApi";
import {
  CROP_LOG_TYPE_ICONS,
  CROP_LOG_TYPE_LABEL,
  formatDate,
} from "../../features/crops/cropDisplay";
import { colors } from "../../theme/colors";

function extractErrorMessage(error: any, fallback: string) {
  if (error?.data?.message) {
    if (Array.isArray(error.data.message)) {
      return error.data.message.join("\n");
    }
    return error.data.message;
  }

  return fallback;
}

export function CropLogDetailsScreen({ navigation, route }: any) {
  const { logId, cropId } = route.params;
  const { data: me } = useGetMeQuery();
  const { data: log, isLoading, isError } = useGetCropLogByIdQuery(logId);
  const [deleteCropLog, { isLoading: isDeleting }] = useDeleteCropLogMutation();

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Se încarcă logul...</Text>
        </View>
      </Screen>
    );
  }

  if (isError || !log) {
    return (
      <Screen>
        <View style={styles.centered}>
          <Text style={styles.loadingText}>Logul nu a putut fi încărcat.</Text>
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

    Alert.alert("Șterge logul", "Această acțiune nu poate fi anulată.", [
      { text: "Anulează", style: "cancel" },
      {
        text: isDeleting ? "Se șterge..." : "Șterge",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteCropLog({ logId: log.id, cropId }).unwrap();
            Alert.alert("Succes", "Logul a fost șters.", [
              {
                text: "OK",
                onPress: () => navigation.navigate("CropDetails", { cropId }),
              },
            ]);
          } catch (error: any) {
            Alert.alert("Eroare", extractErrorMessage(error, "Ștergerea logului a eșuat."));
          }
        },
      },
    ]);
  };

  const metricValue =
    log.numericValue !== null
      ? `${log.numericValue}${log.unit ? ` ${log.unit}` : ""}`
      : "Nespecificat";

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerCard}>
          <View style={styles.iconWrap}>
            <MaterialCommunityIcons
              name={CROP_LOG_TYPE_ICONS[log.type] as any}
              size={22}
              color={colors.sageDark}
            />
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.title}>{log.title}</Text>
            <Text style={styles.subtitle}>{CROP_LOG_TYPE_LABEL[log.type]}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.infoRowWrap}>
            <InfoRow label="Tip" value={CROP_LOG_TYPE_LABEL[log.type]} />
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRowWrap}>
            <InfoRow label="Data" value={formatDate(log.eventDate)} />
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRowWrap}>
            <InfoRow label="Valoare" value={metricValue} />
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRowWrap}>
            <InfoRow
              label="Adăugat de"
              value={
                log.createdBy
                  ? `${log.createdBy.firstName} ${log.createdBy.lastName}`
                  : "Nespecificat"
              }
            />
          </View>
        </View>

        {log.description ? (
          <View style={styles.notesCard}>
            <Text style={styles.notesLabel}>Descriere</Text>
            <Text style={styles.notesValue}>{log.description}</Text>
          </View>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.editBtn, pressed && styles.editBtnPressed]}
          onPress={() => navigation.navigate("EditCropLog", { cropId, logId: log.id })}
        >
          <MaterialCommunityIcons name="pencil-outline" size={18} color={colors.sageDark} />
          <Text style={styles.editBtnText}>Editează înregistrarea</Text>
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
              {isDeleting ? "Se șterge..." : "Șterge înregistrarea"}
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
  headerInfo: { flex: 1, gap: 4 },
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
  infoRowWrap: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 16,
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
