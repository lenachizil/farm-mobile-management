import React from "react";
import { Pressable, StyleSheet, Text, StyleProp, ViewStyle } from "react-native";
import { colors } from "../../theme/colors";

type Props = {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  title,
  onPress,
  variant = "primary",
  disabled,
  style,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" ? styles.primary : styles.secondary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          variant === "primary" ? styles.textPrimary : styles.textSecondary,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  primary: {
    backgroundColor: colors.sage,
    borderColor: colors.sage,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  secondary: {
    backgroundColor: colors.warmWhite,
    borderColor: colors.border,
  },
  text: {
    fontSize: 16,
    fontWeight: "700",
  },
  textPrimary: { color: "#FFFFFF" },
  textSecondary: { color: colors.text },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.5 },
});
