import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ResourcesHubScreen } from "../../screens/resources/ResourcesHubScreen";
import { ResourcesListScreen } from "../../screens/resources/ResourcesListScreen";
import { ResourceDetailsScreen } from "../../screens/resources/ResourceDetailsScreen";
import { CreateResourceScreen } from "../../screens/resources/CreateResourceScreen";
import { EditResourceScreen } from "../../screens/resources/EditResourceScreen";
import { CreateResourceMovementScreen } from "../../screens/resources/CreateResourceMovementScreen";
import { CropsPlaceholderScreen } from "../../screens/resources/CropsPlaceholderScreen";

export type ResourcesStackParamList = {
  ResourcesHub: undefined;
  ResourcesList: undefined;
  ResourceDetails: { resourceId: string };
  CreateResource: undefined;
  EditResource: { resourceId: string };
  CreateResourceMovement: { resourceId: string };
  CropsPlaceholder: undefined;
};

const Stack = createNativeStackNavigator<ResourcesStackParamList>();

export function ResourcesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ResourcesHub" component={ResourcesHubScreen} />
      <Stack.Screen name="ResourcesList" component={ResourcesListScreen} />
      <Stack.Screen name="ResourceDetails" component={ResourceDetailsScreen} />
      <Stack.Screen name="CreateResource" component={CreateResourceScreen} />
      <Stack.Screen name="EditResource" component={EditResourceScreen} />
      <Stack.Screen
        name="CreateResourceMovement"
        component={CreateResourceMovementScreen}
      />
      <Stack.Screen name="CropsPlaceholder" component={CropsPlaceholderScreen} />
    </Stack.Navigator>
  );
}
