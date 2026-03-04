import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthStack } from "./AuthStack";
import { AppStack } from "./AppStack";

export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

const Root = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Root.Navigator screenOptions={{ headerShown: false }}>
      <Root.Screen name="Auth" component={AuthStack} />
      <Root.Screen name="App" component={AppStack} />
    </Root.Navigator>
  );
}
