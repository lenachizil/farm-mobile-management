import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";
import {
  useGetMeQuery,
  useUpdateMeMutation,
} from "../../features/auth/authApi";

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

export function EditProfileScreen({ navigation }: any) {
  const { data: me, isLoading: isMeLoading } = useGetMeQuery();
  const [updateMe, { isLoading }] = useUpdateMeMutation();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneRaw, setPhoneRaw] = useState("");

  useEffect(() => {
    if (!me) return;
    setFirstName(me.firstName ?? "");
    setLastName(me.lastName ?? "");
    setPhoneRaw(me.phoneNumber ?? "");
  }, [me]);

  const phone = useMemo(() => onlyDigits(phoneRaw).slice(0, 8), [phoneRaw]);

  const initials = useMemo(
    () => getInitials(firstName || "?", lastName || "?"),
    [firstName, lastName]
  );

  if (isMeLoading || !me) {
    return (
      <Screen>
        <FormScreen>
          <Text style={styles.subtitle}>Se încarcă profilul...</Text>
        </FormScreen>
      </Screen>
    );
  }

  const isDirty =
    firstName !== (me.firstName ?? "") ||
    lastName !== (me.lastName ?? "") ||
    phone !== (me.phoneNumber ?? "");

  const canSubmit =
    isDirty &&
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    phone.length === 8 &&
    !isLoading;

  const onSubmit = async () => {
    if (!canSubmit) return;

    try {
      await updateMe({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: phone,
      }).unwrap();

      Alert.alert("Succes", "Profilul a fost actualizat.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      let message = "Actualizarea profilului a eșuat.";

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
        <View style={styles.headerBlock}>
          <Text style={styles.title}>Editează profilul</Text>
          <Text style={styles.subtitle}>Modifică datele contului tău</Text>
        </View>

        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
        </View>

        <View style={styles.row2}>
          <View style={styles.col}>
            <AppInput
              label="Prenume"
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Ion"
            />
          </View>

          <View style={styles.col}>
            <AppInput
              label="Nume"
              value={lastName}
              onChangeText={setLastName}
              placeholder="Moraru"
            />
          </View>
        </View>

        <View style={styles.readonlyWrap}>
          <Text style={styles.readonlyLabel}>Email</Text>
          <View style={styles.readonlyField}>
            <Text style={styles.readonlyValue}>{me.email}</Text>
          </View>
        </View>

        <AppInput
          label="Număr de telefon (8 cifre)"
          value={phone}
          onChangeText={setPhoneRaw}
          placeholder="69123456"
          keyboardType="number-pad"
        />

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
  headerBlock: {
    gap: 2,
  },
  title: {
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: colors.ink,
    lineHeight: 34,
  },
  subtitle: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.inkSoft,
  },

  avatarSection: {
    alignItems: "center",
    marginVertical: 4,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 26,
    color: colors.sageDark,
  },

  row2: {
    flexDirection: "row",
    gap: 12,
  },
  col: {
    flex: 1,
  },

  readonlyWrap: {
    gap: 6,
  },
  readonlyLabel: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },
  readonlyField: {
    justifyContent: "center",
    backgroundColor: colors.warmWhite,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    opacity: 0.7,
  },
  readonlyValue: {
    fontFamily: "DMSans_400Regular",
    fontSize: 15,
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
