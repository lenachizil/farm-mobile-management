import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ResourcesHubScreen } from "../../screens/resources/ResourcesHubScreen";
import { ResourcesListScreen } from "../../screens/resources/ResourcesListScreen";
import { ResourceDetailsScreen } from "../../screens/resources/ResourceDetailsScreen";
import { CreateResourceScreen } from "../../screens/resources/CreateResourceScreen";
import { EditResourceScreen } from "../../screens/resources/EditResourceScreen";
import { CreateResourceMovementScreen } from "../../screens/resources/CreateResourceMovementScreen";
import { CropsListScreen } from "../../screens/crops/CropsListScreen";
import { CreateCropScreen } from "../../screens/crops/CreateCropScreen";
import { CropDetailScreen } from "../../screens/crops/CropDetailScreen";
import { EditCropScreen } from "../../screens/crops/EditCropScreen";
import { CreateCropLogScreen } from "../../screens/crops/CreateCropLogScreen";
import { EditCropLogScreen } from "../../screens/crops/EditCropLogScreen";
import { CreateHarvestEntryScreen } from "../../screens/crops/CreateHarvestEntryScreen";
import { EditHarvestEntryScreen } from "../../screens/crops/EditHarvestEntryScreen";
import { CropLogDetailsScreen } from "../../screens/crops/CropLogDetailsScreen";
import { HarvestEntryDetailsScreen } from "../../screens/crops/HarvestEntryDetailsScreen";

export type ResourcesStackParamList = {
  ResourcesHub: undefined;
  ResourcesList: undefined;
  ResourceDetails: { resourceId: string };
  CreateResource: undefined;
  EditResource: { resourceId: string };
  CreateResourceMovement: { resourceId: string };
  CropsList: undefined;
  CropDetails: { cropId: string };
  CreateCrop: undefined;
  EditCrop: { cropId: string };
  CreateCropLog: { cropId: string };
  EditCropLog: { cropId: string; logId: string };
  CropLogDetails: { cropId: string; logId: string };
  CreateHarvestEntry: { cropId: string };
  EditHarvestEntry: { cropId: string; entryId: string };
  HarvestEntryDetails: { cropId: string; entryId: string };
};

const Stack = createNativeStackNavigator<ResourcesStackParamList>();

export function ResourcesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="ResourcesHub" component={ResourcesHubScreen} />
      <Stack.Screen name="ResourcesList" component={ResourcesListScreen} />
      <Stack.Screen name="ResourceDetails" component={ResourceDetailsScreen} />
      <Stack.Screen name="CreateResource" component={CreateResourceScreen} />
      <Stack.Screen name="EditResource" component={EditResourceScreen} />
      <Stack.Screen
        name="CreateResourceMovement"
        component={CreateResourceMovementScreen}
      />
      <Stack.Screen name="CropsList" component={CropsListScreen} />
      <Stack.Screen name="CropDetails" component={CropDetailScreen} />
      <Stack.Screen name="CreateCrop" component={CreateCropScreen} />
      <Stack.Screen name="EditCrop" component={EditCropScreen} />
      <Stack.Screen name="CreateCropLog" component={CreateCropLogScreen} />
      <Stack.Screen name="EditCropLog" component={EditCropLogScreen} />
      <Stack.Screen name="CropLogDetails" component={CropLogDetailsScreen} />
      <Stack.Screen
        name="CreateHarvestEntry"
        component={CreateHarvestEntryScreen}
      />
      <Stack.Screen
        name="EditHarvestEntry"
        component={EditHarvestEntryScreen}
      />
      <Stack.Screen
        name="HarvestEntryDetails"
        component={HarvestEntryDetailsScreen}
      />
    </Stack.Navigator>
  );
}
