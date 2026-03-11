import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { HomeOwnerScreen } from "../screens/app/HomeOwnerScreen";
import { ProfileScreen } from "../screens/app/ProfileScreen";
import { ChangePasswordScreen } from "../screens/auth/ChangePasswordScreen";
import { EditProfileScreen } from "../screens/app/EditProfileScreen";

import { CreateFarmScreen } from "../screens/farms/CreateFarmScreen";
import { FarmOverviewScreen } from "../screens/farms/FarmOverviewScreen";
import { EditFarmScreen } from "../screens/farms/EditFarmScreen";

import { SubdivisionsListScreen } from "../screens/subdivisions/SubdivisionsListScreen";
import { CreateSubdivisionScreen } from "../screens/subdivisions/CreateSubdivisionScreen";
import { EditSubdivisionScreen } from "../screens/subdivisions/EditSubdivisionScreen";
import { SubdivisionDetailScreen } from "../screens/subdivisions/SubdivisionDetailScreen";

import { EmployeesListScreen } from "../screens/employees/EmployeesListScreen";
import { CreateEmployeeScreen } from "../screens/employees/CreateEmployeeScreen";
import { EmployeeDetailScreen } from "../screens/employees/EmployeeDetailScreen";
import { EditEmployeeScreen } from "../screens/employees/EditEmployeeScreen";


export type OwnerStackParamList = {
  HomeOwner: undefined;
  Profile: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;

  CreateFarm: undefined;
  FarmOverview: undefined;
  EditFarm: undefined;

  Subdivisions: undefined;
  CreateSubdivision: undefined;
  EditSubdivision: { subdivisionId: string };
  SubdivisionDetail: { subdivisionId: string };

  Employees: undefined;
  EmployeeDetail: { employeeId: string };
  CreateEmployee: undefined;
  EditEmployee: { employeeId: string };
};

const Stack = createNativeStackNavigator<OwnerStackParamList>();

type OwnerStackProps = {
  hasFarm: boolean;
  hasSubdivisions: boolean;
};

export function OwnerStack({ hasFarm, hasSubdivisions }: OwnerStackProps) {
  const initialRouteName = !hasFarm
    ? "CreateFarm"
    : !hasSubdivisions
      ? "CreateSubdivision"
      : "HomeOwner";

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={initialRouteName}
    >
      <Stack.Screen name="CreateFarm" component={CreateFarmScreen} />
      <Stack.Screen name="HomeOwner" component={HomeOwnerScreen} />

      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />

      <Stack.Screen name="FarmOverview" component={FarmOverviewScreen} />
      <Stack.Screen name="EditFarm" component={EditFarmScreen} />

      <Stack.Screen name="Subdivisions" component={SubdivisionsListScreen} />
      <Stack.Screen
        name="CreateSubdivision"
        component={CreateSubdivisionScreen}
      />
      <Stack.Screen name="EditSubdivision" component={EditSubdivisionScreen} />
      <Stack.Screen
        name="SubdivisionDetail"
        component={SubdivisionDetailScreen}
      />

      <Stack.Screen name="Employees" component={EmployeesListScreen} />
      <Stack.Screen name="EmployeeDetail" component={EmployeeDetailScreen} />
      <Stack.Screen name="CreateEmployee" component={CreateEmployeeScreen} />
      <Stack.Screen name="EditEmployee" component={EditEmployeeScreen} />
    </Stack.Navigator>
  );
}
