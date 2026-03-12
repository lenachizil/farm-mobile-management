import React from "react";
import { ActivityIndicator, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AuthStack } from "./AuthStack";
import { OwnerTabs } from "./OwnerTabs";
import { EmployeeTabs } from "./EmployeeTabs";
import { ChangePasswordScreen } from "../screens/auth/ChangePasswordScreen";
import { CreateFarmScreen } from "../screens/farms/CreateFarmScreen";
import { CreateSubdivisionScreen } from "../screens/subdivisions/CreateSubdivisionScreen";

import { useAppSelector } from "../store/hooks";
import { useGetMeQuery } from "../features/auth/authApi";
import { useGetMySubdivisionsQuery } from "../features/subdivisions/subdivisionApi";

export type RootStackParamList = {
  Auth: undefined;
  ChangePassword: undefined;
  OwnerApp: undefined;
  EmployeeApp: undefined;
};

export type OnboardingStackParamList = {
  CreateFarm: undefined;
  CreateSubdivision: undefined;
};

const Root = createNativeStackNavigator<RootStackParamList>();
const Onboarding = createNativeStackNavigator<OnboardingStackParamList>();

function OwnerAppContainer() {
  const { data: me, isLoading: isMeLoading } = useGetMeQuery();
  const hasFarm = !!me?.farmOwned;

  const { data: subdivisions = [], isLoading: isSubsLoading } =
    useGetMySubdivisionsQuery(undefined, {
      skip: !hasFarm,
    });

  if (isMeLoading || (hasFarm && isSubsLoading)) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  const hasSubdivisions = subdivisions.length > 0;

  if (!hasFarm) {
    return (
      <Onboarding.Navigator screenOptions={{ headerShown: false }}>
        <Onboarding.Screen name="CreateFarm" component={CreateFarmScreen} />
      </Onboarding.Navigator>
    );
  }

  if (!hasSubdivisions) {
    return (
      <Onboarding.Navigator screenOptions={{ headerShown: false }}>
        <Onboarding.Screen name="CreateSubdivision" component={CreateSubdivisionScreen} />
      </Onboarding.Navigator>
    );
  }

  return <OwnerTabs />;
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
        <Root.Screen name="EmployeeApp" component={EmployeeTabs} />
      ) : (
        <Root.Screen name="OwnerApp" component={OwnerAppContainer} />
      )}
    </Root.Navigator>
  );
}