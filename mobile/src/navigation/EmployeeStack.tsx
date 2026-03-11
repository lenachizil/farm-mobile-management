import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { HomeEmployeeScreen } from "../screens/app/HomeEmployeeScreen";
import { ProfileScreen } from "../screens/app/ProfileScreen";
import { EditProfileScreen } from "../screens/app/EditProfileScreen";
import { ChangePasswordScreen } from "../screens/auth/ChangePasswordScreen";

export type EmployeeStackParamList = {
  HomeEmployee: undefined;
  Profile: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
};

const Stack = createNativeStackNavigator<EmployeeStackParamList>();

export function EmployeeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeEmployee" component={HomeEmployeeScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
    </Stack.Navigator>
  );
}
