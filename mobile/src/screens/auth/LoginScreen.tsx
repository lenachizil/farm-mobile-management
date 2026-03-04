import React, { useState } from "react";
import { StyleSheet, Text, View, TextInput, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Screen } from "../../components/layout/Screen";
import { colors } from "../../theme/colors";

export function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Screen>
      <LinearGradient
        colors={[colors.sageDark, colors.sage, colors.sageMid]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={[styles.bubble, styles.bubbleRight]} />
        <View style={[styles.bubble, styles.bubbleLeft]} />

        <View style={styles.logoBox}>
          <MaterialCommunityIcons name="leaf" size={22} color="#fff" />
        </View>

        <Text style={styles.brand}>
          Agro<Text style={styles.brandEm}>Flow</Text>
        </Text>
        <Text style={styles.tagline}>Ferma ta, organizată simplu</Text>
      </LinearGradient>

      <View style={styles.form}>
        <Text style={styles.label}>Adresă email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="ex: owner@mail.com"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
        />

        <Text style={[styles.label, { marginTop: 12 }]}>Parolă</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          placeholderTextColor={colors.muted}
          secureTextEntry
          style={styles.input}
        />

        <Pressable style={styles.btn} onPress={() => navigation.replace("App")}>
          <Text style={styles.btnText}>Autentificare</Text>
        </Pressable>

        <View style={styles.ownerLine}>
          <Text style={styles.ownerText}>Ești un proprietar?</Text>
          <Pressable onPress={() => navigation.navigate("Signup")}>
            <Text style={styles.ownerLink}>Creează cont</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 210,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    position: "relative",
    overflow: "hidden",
  },
  bubble: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  bubbleRight: { top: -50, right: -50 },
  bubbleLeft: {
    bottom: -30,
    left: -40,
    width: 140,
    height: 140,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  logoBox: {
    width: 58,
    height: 58,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
    alignItems: "center",
    justifyContent: "center",
  },

  brand: {
    fontFamily: "Fraunces_300Light",
    fontSize: 28,
    color: "#fff",
  },
  brandEm: {
    fontFamily: "Fraunces_300Light_Italic",
    color: "rgba(255,255,255,0.7)",
  },
  tagline: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    marginTop: -4,
  },

  form: {
    paddingHorizontal: 20,
    paddingTop: 18,
    backgroundColor: colors.cream,
  },
  label: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
    marginBottom: 8,
  },
  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 14,
    fontFamily: "DMSans_400Regular",
    color: colors.ink,
  },

  btn: {
    marginTop: 16,
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.sage,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  btnText: {
    fontFamily: "DMSans_600SemiBold",
    color: "#fff",
    fontSize: 16,
  },

  ownerLine: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  ownerText: {
    fontFamily: "DMSans_400Regular",
    fontSize: 14,
    color: colors.muted,
  },
  ownerLink: {
    fontFamily: "DMSans_600SemiBold",
    fontSize: 13,
    color: colors.sage,
  },
});
