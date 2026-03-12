import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Placeholder — ecranele pentru sarcini vor fi adăugate ulterior
import { View, Text, StyleSheet } from "react-native";
import { colors } from "../../theme/colors";

function TasksPlaceholderScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Sarcini — în curând</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  text: { fontFamily: "DMSans_500Medium", fontSize: 16, color: colors.inkSoft },
});

export type TasksStackParamList = {
  TasksList: undefined;
};

const Stack = createNativeStackNavigator<TasksStackParamList>();

export function TasksStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TasksList" component={TasksPlaceholderScreen} />
    </Stack.Navigator>
  );
}
