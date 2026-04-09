import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  TextInputProps,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../theme/colors";

type Props = TextInputProps & {
  label?: string;
  leftIcon?: keyof typeof MaterialCommunityIcons.glyphMap;
};

export function AppInput({ label, leftIcon, style, ...rest }: Props) {
  const isMultiline = Boolean(rest.multiline);

  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View style={[styles.inputWrapper, isMultiline && styles.inputWrapperMultiline]}>
        {leftIcon ? (
          <MaterialCommunityIcons
            name={leftIcon}
            size={18}
            color={colors.inkSoft}
            style={styles.icon}
          />
        ) : null}

        <TextInput
          placeholderTextColor={colors.muted}
          style={[styles.input, isMultiline && styles.inputMultiline, style]}
          {...rest}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: "DMSans_500Medium",
    fontSize: 13,
    color: colors.inkSoft,
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.warmWhite,
    paddingHorizontal: 14,
    height: 48,
  },
  inputWrapperMultiline: {
    height: "auto",
    minHeight: 96,
    alignItems: "flex-start",
    paddingVertical: 10,
  },

  icon: {
    marginRight: 8,
  },

  input: {
    flex: 1,
    fontFamily: "DMSans_400Regular",
    color: colors.ink,
  },
  inputMultiline: {
    textAlignVertical: "top",
    minHeight: 72,
    paddingTop: 0,
  },
});