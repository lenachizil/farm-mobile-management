import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, ViewStyle } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "../../theme/colors";

type SectionActionButtonProps = {
  onPress: () => void;
  label?: string;
  iconName?: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function SectionActionButton({
  onPress,
  label = "Adaugă",
  iconName = "plus",
  style,
  textStyle,
}: SectionActionButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, style]}
      onPress={onPress}
    >
      <MaterialCommunityIcons name={iconName} size={15} color={colors.sageDark} />
      <Text style={[styles.text, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  buttonPressed: {
    backgroundColor: colors.border,
  },
  text: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.sageDark,
  },
});
