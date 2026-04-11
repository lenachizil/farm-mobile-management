import React from "react";
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";

import { colors } from "../../theme/colors";

type BackLinkProps = {
  onPress: () => void;
  label?: string;
  containerStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function BackLink({
  onPress,
  label = "Înapoi",
  containerStyle,
  textStyle,
}: BackLinkProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <Pressable onPress={onPress}>
        <Text style={[styles.text, textStyle]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    alignItems: "center",
  },
  text: {
    fontFamily: "DMSans_500Medium",
    fontSize: 14,
    color: colors.sageDark,
  },
});
