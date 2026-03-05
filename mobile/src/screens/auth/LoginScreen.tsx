import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "../../components/layout/Screen";
import { FormScreen } from "../../components/layout/FormScreen";
import { LoginHero } from "../../components/auth/LoginHero";
import { AppInput } from "../../components/ui/AppInput";
import { AppButton } from "../../components/ui/AppButton";
import { colors } from "../../theme/colors";

export function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Screen>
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
          title="Autentificare"
          onPress={() => navigation.replace("App")}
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
