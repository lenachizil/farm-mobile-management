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

export function RootNavigator() {
  const { isAuthenticated, isHydrated, user } = useAppSelector(
    (state) => state.auth
  );

  const { data: me, isLoading, isFetching } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  });

  if (!isHydrated || (isAuthenticated && (isLoading || isFetching))) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  const hasFarm = !!me?.farmOwned;

  return (
    <Root.Navigator screenOptions={{ headerShown: false }}>
      {!isAuthenticated ? (
        <Root.Screen name="Auth" component={AuthStack} />
      ) : user?.mustChangePassword ? (
        <Root.Screen name="ChangePassword" component={ChangePasswordScreen} />
      ) : user?.role === "EMPLOYEE" ? (
        <Root.Screen name="EmployeeApp" component={EmployeeStack} />
      ) : (
        <Root.Screen name="OwnerApp">
          {() => (
            <OwnerStack
              key={hasFarm ? "owner-with-farm" : "owner-no-farm"}
              hasFarm={hasFarm}
            />
          )}
        </Root.Screen>
      )}
    </Root.Navigator>
  );
}