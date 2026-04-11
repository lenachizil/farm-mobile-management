import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { TasksListScreen } from "../../screens/tasks/TasksListScreen";
import { TaskDetailsScreen } from "../../screens/tasks/TaskDetailsScreen";
import { TaskFormScreen } from "../../screens/tasks/TaskFormScreen";

export type TasksStackParamList = {
  TasksList: undefined;
  TaskDetails: { taskId: string };
  TaskForm: { mode: "create" | "edit"; taskId?: string; assignedToId?: string };
};

const Stack = createNativeStackNavigator<TasksStackParamList>();

export function TasksStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="TasksList" component={TasksListScreen} />
      <Stack.Screen name="TaskDetails" component={TaskDetailsScreen} />
      <Stack.Screen name="TaskForm" component={TaskFormScreen} />
    </Stack.Navigator>
  );
}
