import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Placeholder — ecranele pentru animale vor fi adăugate ulterior
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";

function AnimalsPlaceholderScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Animale — în curând</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  text: { fontFamily: "DMSans_500Medium", fontSize: 16, color: colors.inkSoft },
});

export type AnimalsStackParamList = {
  AnimalsList: undefined;
};

const Stack = createNativeStackNavigator<AnimalsStackParamList>();

export function AnimalsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AnimalsList" component={AnimalsPlaceholderScreen} />
    </Stack.Navigator>
  );
}
