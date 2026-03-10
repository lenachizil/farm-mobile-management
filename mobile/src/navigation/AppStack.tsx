import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { HomeScreen } from "../screens/app/HomeScreen";
import { HomeOwnerScreen } from "../screens/app/HomeOwnerScreen";
import { HomeEmployeeScreen } from "../screens/app/HomeEmployeeScreen";
import { ProfileScreen } from "../screens/app/ProfileScreen";
import { EditProfileScreen } from "../screens/app/EditProfileScreen";
import { CreateFarmScreen } from "../screens/onboarding/CreateFarmScreen";
import { SubdivisionsListScreen } from "../screens/onboarding/SubdivisionsListScreen";
import { CreateEmployeeScreen } from "../screens/onboarding/CreateEmployeeScreen";
import { ChangePasswordScreen } from "../screens/auth/ChangePasswordScreen";
import { FarmOverviewScreen } from "../screens/onboarding/FarmOverviewScreen";
import { EditFarmScreen } from "../screens/onboarding/EditFarmScreen";
import { CreateSubdivisionScreen } from "../screens/onboarding/CreateSubdivisionScreen";
import { EditSubdivisionScreen } from "../screens/onboarding/EditSubdivisionScreen";
import { SubdivisionDetailScreen } from "../screens/onboarding/SubdivisionDetailScreen";
import { EmployeesListScreen } from "../screens/onboarding/EmployeesListScreen";
import { EditEmployeeScreen } from "../screens/onboarding/EditEmployeeScreen";

export type AppStackParamList = {
  Home: undefined;
  HomeOwner: undefined;
  HomeEmployee: undefined;

  Profile: undefined;
  EditProfile: undefined;

  CreateFarm: undefined;
  FarmOverview: undefined;
  EditFarm: undefined;

  Subdivisions: undefined;
  CreateSubdivision: undefined;
  EditSubdivision: { subdivisionId: string };
  SubdivisionDetail: { subdivisionId: string };

  Employees: undefined;
  CreateEmployee: undefined;
  EditEmployee: { employee: any };

  ChangePassword: undefined;
};

const Stack = createNativeStackNavigator<AppStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="HomeOwner"
        component={HomeOwnerScreen}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="HomeEmployee"
        component={HomeEmployeeScreen}
        options={{ headerShown: false }}
      />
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
      <Stack.Screen
        name="Subdivisions"
        component={SubdivisionsListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateSubdivision"
        component={CreateSubdivisionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EditSubdivision"
        component={EditSubdivisionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SubdivisionDetail"
        component={SubdivisionDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Employees"
        component={EmployeesListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateEmployee"
        component={CreateEmployeeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EditEmployee"
        component={EditEmployeeScreen}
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
