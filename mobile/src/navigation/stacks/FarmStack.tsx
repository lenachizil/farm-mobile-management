import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { FarmOverviewScreen } from "../../screens/farms/FarmOverviewScreen";
import { EditFarmScreen } from "../../screens/farms/EditFarmScreen";
import { SubdivisionsListScreen } from "../../screens/subdivisions/SubdivisionsListScreen";
import { CreateSubdivisionScreen } from "../../screens/subdivisions/CreateSubdivisionScreen";
import { EditSubdivisionScreen } from "../../screens/subdivisions/EditSubdivisionScreen";
import { SubdivisionDetailScreen } from "../../screens/subdivisions/SubdivisionDetailScreen";
import { EmployeesListScreen } from "../../screens/employees/EmployeesListScreen";
import { CreateEmployeeScreen } from "../../screens/employees/CreateEmployeeScreen";
import { EditEmployeeScreen } from "../../screens/employees/EditEmployeeScreen";
import { EmployeeDetailScreen } from "../../screens/employees/EmployeeDetailScreen";
import { ReportsScreen } from "../../screens/reports/ReportsScreen";
import { TasksListScreen } from "../../screens/tasks/TasksListScreen";
import { TaskDetailsScreen } from "../../screens/tasks/TaskDetailsScreen";
import { TaskFormScreen } from "../../screens/tasks/TaskFormScreen";

export type FarmStackParamList = {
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

  Reports: undefined;

  TasksList: undefined;
  TaskDetails: { taskId: string };
  TaskForm: { mode: "create" | "edit"; taskId?: string; assignedToId?: string };
};

const Stack = createNativeStackNavigator<FarmStackParamList>();

export function FarmStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
      }}
    >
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

      <Stack.Screen name="Reports" component={ReportsScreen} />

      <Stack.Screen name="TasksList" component={TasksListScreen} />
      <Stack.Screen name="TaskDetails" component={TaskDetailsScreen} />
      <Stack.Screen name="TaskForm" component={TaskFormScreen} />
    </Stack.Navigator>
  );
}
