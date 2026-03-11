import React from "react";
import { ActivityIndicator, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AuthStack } from "./AuthStack";
import { OwnerStack } from "./OwnerStack";
import { EmployeeStack } from "./EmployeeStack";
import { ChangePasswordScreen } from "../screens/auth/ChangePasswordScreen";

import { useAppSelector } from "../store/hooks";
import { useGetMeQuery } from "../features/auth/authApi";

export type RootStackParamList = {
  Auth: undefined;
  ChangePassword: undefined;
  OwnerApp: undefined;
  EmployeeApp: undefined;
};

const Root = createNativeStackNavigator<RootStackParamList>();

function OwnerAppContainer() {
  const { data: me } = useGetMeQuery();
  const hasFarm = !!me?.farmOwned;

  return <OwnerStack hasFarm={hasFarm} />;
}

export function RootNavigator() {
  const { isAuthenticated, isHydrated, user } = useAppSelector(
    (state) => state.auth
  );

  const { isLoading } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });

  if (!isHydrated || (isAuthenticated && isLoading)) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <Root.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Root.Screen name="Auth" component={AuthStack} />
      ) : user?.mustChangePassword ? (
        <Root.Screen name="ChangePassword" component={ChangePasswordScreen} />
      ) : user?.role === "EMPLOYEE" ? (
        <Root.Screen name="EmployeeApp" component={EmployeeStack} />
      ) : (
        <Root.Screen name="OwnerApp" component={OwnerAppContainer} />
      )}
    </Root.Navigator>
  );
}