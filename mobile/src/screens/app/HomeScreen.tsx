import React from "react";
import { View, Text, Button } from "react-native";

export function HomeScreen({ navigation }: any) {
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Home</Text>

      <Button
        title="Create Farm"
        onPress={() => navigation.navigate("CreateFarm")}
      />
      <Button
        title="Subdivisions"
        onPress={() => navigation.navigate("Subdivisions")}
      />
      <Button
        title="Employees"
        onPress={() => navigation.navigate("Employees")}
      />
      <Button title="Profile" onPress={() => navigation.navigate("Profile")} />

      <Button
        title="Logout (simulate)"
        onPress={() => navigation.replace("Auth")}
      />
    </View>
  );
}
