import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { LoginHero } from "../../components/auth/LoginHero";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

import { useLoginMutation } from "../../features/auth/authApi";
import { saveAccessToken } from "../../features/auth/authStorage";
import { setCredentials } from "../../features/auth/authSlice";
import { useAppDispatch } from "../../store/hooks";

export function LoginScreen({ navigation }: any) {
  const dispatch = useAppDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [login, { isLoading }] = useLoginMutation();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Date lipsă", "Introdu emailul și parola.");
      return;
    }

    try {
      const response = await login({
        email: email.trim(),
        password,
      }).unwrap();

      await saveAccessToken(response.accessToken);
      dispatch(setCredentials(response));
    } catch (error: any) {
      let message = "Autentificarea a eșuat. Încearcă din nou.";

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
      <LoginHero />

      <FormScreen>
        <AppInput
          label="Adresă email"
          value={email}
          onChangeText={setEmail}
          placeholder="ex: owner@mail.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <AppInput
          label="Parolă"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        <AppButton
          title={isLoading ? "Se autentifică..." : "Autentificare"}
          onPress={handleLogin}
        />

        <View style={styles.ownerLine}>
          <Text style={styles.ownerText}>Ești un proprietar?</Text>
          <Pressable onPress={() => navigation.navigate("Signup")}>
            <Text style={styles.ownerLink}>Creează cont</Text>
          </Pressable>
        </View>
      </FormScreen>
    </Screen>
  );
}

const styles = StyleSheet.create({
  ownerLine: {
    marginTop: 4,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  ownerText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.muted,
    marginRight: 6,
  },
  ownerLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sage,
  },
});