import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

// --- Mock data (înlocuiește cu date reale când conectezi backend-ul) ---
const MOCK_USER = {
  firstName: "Ion",
  lastName: "Moraru",
  email: "ion.moraru@ferma.md",
  phoneNumber: "69123456",
};

function getInitials(firstName: string, lastName: string) {
  return `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
}

function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

export function EditProfileScreen({ navigation }: any) {
  const [firstName, setFirstName] = useState(MOCK_USER.firstName);
  const [lastName, setLastName] = useState(MOCK_USER.lastName);
  const [phoneRaw, setPhoneRaw] = useState(MOCK_USER.phoneNumber);

  const phone = useMemo(() => onlyDigits(phoneRaw).slice(0, 8), [phoneRaw]);

  const initials = useMemo(
    () => getInitials(firstName || "?", lastName || "?"),
    [firstName, lastName],
  );

  const isDirty =
    firstName !== MOCK_USER.firstName ||
    lastName !== MOCK_USER.lastName ||
    phone !== MOCK_USER.phoneNumber;

  const canSubmit =
    isDirty &&
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    phone.length === 8;

  const onSubmit = async () => {
    // TODO:
    // await updateMe({
    //   firstName: firstName.trim(),
    //   lastName: lastName.trim(),
    //   phoneNumber: phone,
    // }).unwrap()

    navigation.goBack();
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
            <Text style={styles.readonlyValue}>{MOCK_USER.email}</Text>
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