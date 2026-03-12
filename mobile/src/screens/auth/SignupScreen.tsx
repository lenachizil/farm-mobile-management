import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { AuthHeader } from "../../components/auth/AuthHeader";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { DateField } from "../../components/ui/DateField";
import { RequirementRow, StrengthBars } from "../../components/ui/PasswordStrength";
import { colors } from "../../theme/colors";
import {
  getPasswordHints,
  getPasswordStrength,
  STRENGTH_COLOR,
  Strength,
} from "../../utils/passwordStrength";

import { useSignupMutation } from "../../features/auth/authApi";
import { saveAccessToken } from "../../features/auth/authStorage";
import { setCredentials } from "../../features/auth/authSlice";
import { useAppDispatch } from "../../store/hooks";

function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

function formatDateToIso(date: Date) {
  return date.toISOString().split("T")[0];
}

export function SignupScreen({ navigation }: any) {
  const dispatch = useAppDispatch();
  const [signup, { isLoading }] = useSignupMutation();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [birthDate, setBirthDate] = useState<Date | null>(null);

  const [email, setEmail] = useState("");
  const [phoneRaw, setPhoneRaw] = useState("");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const phone = useMemo(() => onlyDigits(phoneRaw).slice(0, 8), [phoneRaw]);

  const hints = useMemo(() => getPasswordHints(password), [password]);
  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const confirmOk = confirm.length > 0 && confirm === password;

  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    birthDate !== null &&
    email.trim().length > 0 &&
    phone.length === 8 &&
    hints.minLen &&
    confirmOk;

  const handleSignup = async () => {
    if (!canSubmit || !birthDate) return;

    try {
      const response = await signup({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate: formatDateToIso(birthDate),
        email: email.trim().toLowerCase(),
        phoneNumber: phone,
        password,
      }).unwrap();

      await saveAccessToken(response.accessToken);
      dispatch(setCredentials(response));
    } catch (error: any) {
      let message = "Crearea contului a eșuat. Încearcă din nou.";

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
    <Screen edges={["top", "bottom", "left", "right"]}>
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

        {password.length > 0 && (
          <View style={styles.strengthWrap}>
            <StrengthBars score={strength.score} />
            <Text style={[styles.strengthText, { color: STRENGTH_COLOR[strength.label as Strength] }]}>
              Putere: {strength.label}
            </Text>
            <RequirementRow ok={hints.minLen} text="Minim 8 caractere" />
            <RequirementRow ok={hints.hasUpper && hints.hasDigit} text="O literă mare și o cifră" />
            <RequirementRow ok={hints.hasSpecial} text="Un caracter special (recomandat)" />
          </View>
        )}

        <AppInput
          label="Confirmă parola"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="········"
          secureTextEntry
        />

        {!confirmOk && confirm.length > 0 && (
          <Text style={styles.errorText}>Parolele nu coincid.</Text>
        )}

        <AppButton
          title={isLoading ? "Se creează contul..." : "Creează cont"}
          disabled={!canSubmit || isLoading}
          onPress={handleSignup}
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

  strengthWrap: { gap: 6 },
  strengthText: {
    fontFamily: "DMSans_500Medium",
    fontSize: 12,
    marginBottom: 2,
  },
  errorText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.danger,
  },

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