import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AnimalsListScreen } from "../../screens/animals/AnimalsListScreen";
import { AnimalDetailsScreen } from "../../screens/animals/AnimalDetailsScreen";
import { CreateAnimalScreen } from "../../screens/animals/CreateAnimalScreen";
import { EditAnimalScreen } from "../../screens/animals/EditAnimalScreen";
import { CreateAnimalLogScreen } from "../../screens/animals/CreateAnimalLogScreen";
import { EditAnimalLogScreen } from "../../screens/animals/EditAnimalLogScreen";
import { AnimalLogDetailsScreen } from "../../screens/animals/AnimalLogDetailsScreen";
import { CreateAnimalProductionScreen } from "../../screens/animals/CreateAnimalProductionScreen";
import { EditAnimalProductionScreen } from "../../screens/animals/EditAnimalProductionScreen";
import { AnimalProductionDetailsScreen } from "../../screens/animals/AnimalProductionDetailsScreen";
import { AnimalQrScreen } from "../../screens/animals/AnimalQrScreen";
import { ScanAnimalQrScreen } from "../../screens/animals/ScanAnimalQrScreen";

export type AnimalsStackParamList = {
  AnimalsList: undefined;
  AnimalDetails: { animalId: string };
  AnimalLogDetails: { logId: string };
  AnimalProductionDetails: { productionId: string };
  CreateAnimal: undefined;
  EditAnimal: { animalId: string };
  CreateAnimalLog: { animalId: string };
  EditAnimalLog: { logId: string };
  CreateAnimalProduction: { animalId: string };
  EditAnimalProduction: { productionId: string };
  AnimalQrScreen: { animalId: string };
  ScanAnimalQr: undefined;
};

const Stack = createNativeStackNavigator<AnimalsStackParamList>();

export function AnimalsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="AnimalsList" component={AnimalsListScreen} />
      <Stack.Screen name="AnimalDetails" component={AnimalDetailsScreen} />
      <Stack.Screen
        name="AnimalLogDetails"
        component={AnimalLogDetailsScreen}
      />
      <Stack.Screen
        name="AnimalProductionDetails"
        component={AnimalProductionDetailsScreen}
      />
      <Stack.Screen name="CreateAnimal" component={CreateAnimalScreen} />
      <Stack.Screen name="EditAnimal" component={EditAnimalScreen} />
      <Stack.Screen name="CreateAnimalLog" component={CreateAnimalLogScreen} />
      <Stack.Screen name="EditAnimalLog" component={EditAnimalLogScreen} />
      <Stack.Screen
        name="CreateAnimalProduction"
        component={CreateAnimalProductionScreen}
      />
      <Stack.Screen
        name="EditAnimalProduction"
        component={EditAnimalProductionScreen}
      />
      <Stack.Screen name="AnimalQrScreen" component={AnimalQrScreen} />
      <Stack.Screen name="ScanAnimalQr" component={ScanAnimalQrScreen} />
    </Stack.Navigator>
  );
}
