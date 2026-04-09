import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/colors";

export function LoginHero() {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[colors.sageDark, colors.sage, colors.sageMid]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.hero,
        {
          paddingTop: insets.top + 28,
          minHeight: 210 + insets.top,
        },
      ]}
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
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  bubble: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  bubbleRight: { top: -50, right: -50 },
  bubbleLeft: {
    bottom: -30,
    left: -40,
    width: 140,
    height: 140,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  logoBox: {
    width: 58,
    height: 58,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontFamily: 'Fraunces_300Light',
    fontSize: 28,
    color: '#fff',
  },
  brandEm: {
    fontFamily: 'Fraunces_300Light_Italic',
    color: 'rgba(255,255,255,0.7)',
  },
  tagline: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: -4,
  },
});