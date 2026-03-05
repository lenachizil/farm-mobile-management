import React from "react";
import { View, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { AppButton } from "../../components/ui/AppButton";
import type { AppStackParamList } from "../../navigation/AppStack";

type ProfileNav = NativeStackNavigationProp<AppStackParamList, "Profile">;

export function ProfileScreen() {
  const navigation = useNavigation<ProfileNav>();

  return (
    <View style={{ padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: "600" }}>Profile</Text>

      <AppButton
        title="Schimbă parola"
        onPress={() => navigation.navigate("ChangePassword")}
      />
    </View>
  );
}
