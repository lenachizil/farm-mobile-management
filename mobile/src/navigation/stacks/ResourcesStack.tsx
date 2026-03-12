import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Placeholder — ecranele pentru resurse vor fi adăugate ulterior
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";

function ResourcesPlaceholderScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Resurse — în curând</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  text: { fontFamily: "DMSans_500Medium", fontSize: 16, color: colors.inkSoft },
});

export type ResourcesStackParamList = {
  ResourcesList: undefined;
};

const Stack = createNativeStackNavigator<ResourcesStackParamList>();

export function ResourcesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ResourcesList" component={ResourcesPlaceholderScreen} />
    </Stack.Navigator>
  );
}
