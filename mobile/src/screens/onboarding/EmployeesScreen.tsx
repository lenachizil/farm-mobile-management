import React from "react";
import { View, Text } from "react-native";

import { AppButton } from '../../components/ui/AppButton';

export function EmployeesScreen({ navigation }: any) {
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: '600' }}>Employees</Text>
      <AppButton title="Adaugă angajat" onPress={() => navigation.navigate('CreateEmployee')} />
    </View>
  );
}