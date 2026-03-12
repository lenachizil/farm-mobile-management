import React, { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { DateField } from "../../components/ui/DateField";
import { SelectField } from "../../components/ui/SelectField";
import { useCreateEmployeeMutation } from "../../features/employees/employeeApi";
import { useGetMySubdivisionsQuery } from "../../features/subdivisions/subdivisionApi";
import { colors } from "../../theme/colors";

function onlyDigits(s: string) {
  return s.replace(/\D/g, "");
}

function formatDateToIso(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function CreateEmployeeScreen({ navigation }: any) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthDate, setBirthDate] = useState<Date | null>(null);

  const [email, setEmail] = useState("");
  const [phoneRaw, setPhoneRaw] = useState("");
  const [subdivisionId, setSubdivisionId] = useState<string | null>(null);
  const [initialPassword, setInitialPassword] = useState("");

  const [createEmployee, { isLoading }] = useCreateEmployeeMutation();

  const { data: subdivisions = [], isLoading: isSubdivisionsLoading } =
    useGetMySubdivisionsQuery(
      { activeOnly: true },
      {
        refetchOnMountOrArgChange: true,
      }
    );

  const phone = useMemo(() => onlyDigits(phoneRaw).slice(0, 8), [phoneRaw]);

  const subdivisionOptions = subdivisions.map((s) => ({
    id: s.id,
    label: s.name,
  }));

  const hasSubdivisions = subdivisionOptions.length > 0;

  const canSubmit =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    birthDate !== null &&
    email.trim().length > 0 &&
    phone.length === 8 &&
    subdivisionId !== null &&
    initialPassword.length >= 6 &&
    hasSubdivisions &&
    !isLoading;

  const onSubmit = async () => {
    if (!canSubmit || !birthDate || !subdivisionId) return;

    try {
      await createEmployee({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate: formatDateToIso(birthDate),
        email: email.trim().toLowerCase(),
        phoneNumber: phone,
        subdivisionId,
        initialPassword,
      }).unwrap();

      Alert.alert("Succes", "Angajatul a fost creat.", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      let message = "Crearea angajatului a eșuat.";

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
            <Text style={styles.title}>Angajat nou</Text>
            <Text style={styles.subtitle}>Creează un angajat pentru fermă</Text>
          </View>
        </View>
        {!isSubdivisionsLoading && !hasSubdivisions && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Nu există subdiviziuni active. Creează mai întâi o subdiviziune.
            </Text>
            <Pressable onPress={() => navigation.navigate("CreateSubdivision")}>
              <Text style={styles.warningLink}>Creează subdiviziune</Text>
            </Pressable>
          </View>
        )}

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
          options={subdivisionOptions}
          onChange={setSubdivisionId}
        />

        <AppInput
          label="Parolă inițială"
          value={initialPassword}
          onChangeText={setInitialPassword}
          placeholder="minim 6 caractere"
          secureTextEntry
        />

        <Text style={styles.hint}>
          Angajatul va fi obligat să schimbe parola la prima autentificare.
        </Text>

        <AppButton
          title={isLoading ? "Se creează..." : "Creează angajat"}
          disabled={!canSubmit}
          onPress={onSubmit}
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

  row2: { flexDirection: "row", gap: 12 },
  col: { flex: 1 },

  hint: {
    fontFamily: "DMSans_400Regular",
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },

  warningBox: {
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  warningText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 13,
    color: colors.inkSoft,
  },
  warningLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sageDark,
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