import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { AuthHeader } from "../../components/auth/AuthHeader";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { DateField } from "../../components/ui/DateField";
import { colors } from "../../theme/colors";

function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

export function SignupScreen({ navigation }: any) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [birthDate, setBirthDate] = useState<Date | null>(null);

  const [email, setEmail] = useState("");
  const [phoneRaw, setPhoneRaw] = useState("");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const phone = useMemo(() => onlyDigits(phoneRaw).slice(0, 8), [phoneRaw]);

  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    birthDate !== null &&
    email.trim().length > 0 &&
    phone.length === 8 &&
    password.length >= 6 &&
    confirm === password;

  return (
    <Screen>
      <AuthHeader title="Cont nou" subtitle="Înregistrare proprietar fermă" />

      <FormScreen>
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

        <DateField
          label="Data nașterii"
          value={birthDate}
          onChange={setBirthDate}
          maximumDate={new Date()}
        />

        <AppInput
          label="Adresă email"
          value={email}
          onChangeText={setEmail}
          placeholder="ion.moraru@ferma.md"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <AppInput
          label="Număr de telefon (8 cifre)"
          value={phone}
          onChangeText={setPhoneRaw}
          placeholder="69123456"
          keyboardType="number-pad"
        />

        <AppInput
          label="Parolă"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        <AppInput
          label="Confirmă parola"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="••••••••"
          secureTextEntry
        />

        <AppButton
          title="Creează cont"
          disabled={!canSubmit}
          onPress={() => navigation.goBack()}
        />

        <View style={styles.bottomLine}>
          <Text style={styles.bottomText}>Ai deja cont?</Text>
          <Pressable onPress={() => navigation.goBack()}>
            <Text style={styles.bottomLink}>Autentifică-te</Text>
          </Pressable>
        </View>
      </FormScreen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row2: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },

  bottomLine: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  bottomText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.muted,
    marginRight: 6,
  },
  bottomLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
  },
});
