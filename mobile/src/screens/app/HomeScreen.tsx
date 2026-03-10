import React from "react";
import { View, Text, Button } from "react-native";

export function HomeScreen({ navigation }: any) {
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Home</Text>

      <Button
        title="Home Owner"
        onPress={() => navigation.navigate("HomeOwner")}
      />

      <Button
        title="Home Employee"
        onPress={() => navigation.navigate("HomeEmployee")}
      />

      {/* FARM */}
      <Button
        title="Create Farm"
        onPress={() => navigation.navigate("CreateFarm")}
      />

      <Button
        title="Farm Overview"
        onPress={() => navigation.navigate("FarmOverview")}
      />

      <Button
        title="Edit Farm"
        onPress={() => navigation.navigate("EditFarm")}
      />

      {/* MODULES */}
      <Button
        title="Subdivisions"
        onPress={() => navigation.navigate("Subdivisions")}
      />

      <Button
        title="Employees"
        onPress={() => navigation.navigate("Employees")}
      />

      <Button
        title="Create Employee"
        onPress={() => navigation.navigate("CreateEmployee")}
      />

      {/* USER */}
      <Button title="Profile" onPress={() => navigation.navigate("Profile")} />

      {/* AUTH */}
      <Button
        title="Change password"
        onPress={() => navigation.navigate("ChangePassword")}
      />

      <Button
        title="Logout (simulate)"
        onPress={() => navigation.replace("Auth")}
      />
    </View>
  );
}
