import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { HomeScreen } from "../screens/app/HomeScreen";
import { ProfileScreen } from "../screens/app/ProfileScreen";
import { EditProfileScreen } from "../screens/app/EditProfileScreen";
import { CreateFarmScreen } from "../screens/onboarding/CreateFarmScreen";
import { SubdivisionsScreen } from "../screens/onboarding/SubdivisionsScreen";
import { EmployeesScreen } from "../screens/onboarding/EmployeesScreen";
import { CreateEmployeeScreen } from "../screens/onboarding/CreateEmployeeScreen";
import { ChangePasswordScreen } from "../screens/auth/ChangePasswordScreen";
import { FarmOverviewScreen } from "../screens/onboarding/FarmOverviewScreen";
import { EditFarmScreen } from "../screens/onboarding/EditFarmScreen";

export type AppStackParamList = {
  Home: undefined;

  Profile: undefined;
  EditProfile: undefined;

  CreateFarm: undefined;
  FarmOverview: undefined;
  EditFarm: undefined;

  Subdivisions: undefined;

  Employees: undefined;
  CreateEmployee: undefined;

  ChangePassword: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateFarm"
        component={CreateFarmScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FarmOverview"
        component={FarmOverviewScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="EditFarm"
        component={EditFarmScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Subdivisions" component={SubdivisionsScreen} />
      <Stack.Screen name="Employees" component={EmployeesScreen} />
      <Stack.Screen
        name="CreateEmployee"
        component={CreateEmployeeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
