import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ProfileScreen } from "../../screens/app/ProfileScreen";
import { EditProfileScreen } from "../../screens/app/EditProfileScreen";
import { ChangePasswordScreen } from "../../screens/auth/ChangePasswordScreen";
import { NotificationsListScreen } from "../../screens/notifications/NotificationsListScreen";
import { NotificationDetailsScreen } from "../../screens/notifications/NotificationDetailsScreen";

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  NotificationsList: undefined;
  NotificationDetails: { notificationId: string };
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right",
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="NotificationsList" component={NotificationsListScreen} />
      <Stack.Screen
        name="NotificationDetails"
        component={NotificationDetailsScreen}
      />
    </Stack.Navigator>
  );
}
