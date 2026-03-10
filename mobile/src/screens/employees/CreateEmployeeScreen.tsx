import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { AuthHeader } from "../../components/auth/AuthHeader";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { colors } from "../../theme/colors";

type Subdivision = {
  id: string;
  name: string;
};

const MOCK_SUBDIVISIONS: Subdivision[] = [
  { id: "sub1", name: "Grajd vaci" },
  { id: "sub2", name: "Depozit furaje" },
  { id: "sub3", name: "Câmp grâu" },
];

function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

export function CreateEmployeeScreen({ navigation }: any) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState<Date | null>(null);

  const [email, setEmail] = useState("");
  const [phoneRaw, setPhoneRaw] = useState("");

  const [subdivisionId, setSubdivisionId] = useState<string | null>(null);

  const [initialPassword, setInitialPassword] = useState("");

  const phone = useMemo(() => onlyDigits(phoneRaw).slice(0, 8), [phoneRaw]);

  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    birthDate !== null &&
    email.trim().length > 0 &&
    phone.length === 8 &&
    subdivisionId !== null &&
    initialPassword.length >= 6;

  return (
    <Screen>
      <AuthHeader title="Angajat nou" subtitle="Creare angajat nou" />

      <FormScreen>
        <View style={styles.row2}>
          <View style={styles.col}>
            <AppInput
              label="Prenume"
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Ana"
            />
          </View>
          <View style={styles.col}>
            <AppInput
              label="Nume"
              value={lastName}
              onChangeText={setLastName}
              placeholder="Popescu"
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
          placeholder="ana.popescu@ferma.md"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <AppInput
          label="Număr de telefon"
          value={phone}
          onChangeText={setPhoneRaw}
          placeholder="8 cifre"
          keyboardType="number-pad"
        />
        <SelectField
          label="Subdiviziune"
          value={subdivisionId}
          options={MOCK_SUBDIVISIONS.map((s) => ({
            id: s.id,
            label: s.name,
          }))}
          onChange={setSubdivisionId}
        />
        <AppInput
          label="Parolă inițială"
          value={initialPassword}
          onChangeText={setInitialPassword}
          placeholder="minim 8 caractere"
          secureTextEntry
        />

        <Text style={styles.hint}>
          Angajatul va fi obligat să schimbe parola la prima autentificare.
        </Text>

        <AppButton
          title="Creează angajat"
          disabled={!canSubmit}
          onPress={() => {
            // UI only: după conectare cu backend → create + refetch list
            navigation.goBack();
          }}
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
  row2: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },

  hint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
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
