import React from "react";
import { View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { CommonActions, NavigatorScreenParams } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { HomeEmployeeScreen } from "../screens/app/HomeEmployeeScreen";
import { AnimalsStack } from "./stacks/AnimalsStack";
import type { AnimalsStackParamList } from "./stacks/AnimalsStack";
import { ResourcesStack } from "./stacks/ResourcesStack";
import type { ResourcesStackParamList } from "./stacks/ResourcesStack";
import { TasksStack } from "./stacks/TasksStack";
import type { TasksStackParamList } from "./stacks/TasksStack";
import { ProfileStack } from "./stacks/ProfileStack";
import type { ProfileStackParamList } from "./stacks/ProfileStack";
import { colors } from "../theme/colors";

export type EmployeeTabsParamList = {
  Acasă: undefined;
  Animale: NavigatorScreenParams<AnimalsStackParamList>;
  Resurse: NavigatorScreenParams<ResourcesStackParamList>;
  Sarcini: NavigatorScreenParams<TasksStackParamList>;
  Profil: NavigatorScreenParams<ProfileStackParamList>;
};

const Tab = createBottomTabNavigator<EmployeeTabsParamList>();

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

const TAB_ICONS: Record<string, { focused: IconName; unfocused: IconName }> = {
  Acasă: { focused: "home", unfocused: "home-outline" },
  Animale: { focused: "cow", unfocused: "cow" },
  Resurse: { focused: "package-variant", unfocused: "package-variant-closed" },
  Sarcini: { focused: "clipboard-check", unfocused: "clipboard-check-outline" },
  Profil: { focused: "account", unfocused: "account-outline" },
};

function TabIcon({
  routeName,
  focused,
  color,
}: {
  routeName: string;
  focused: boolean;
  color: string;
}) {
  const icons = TAB_ICONS[routeName];
  const name = focused ? icons.focused : icons.unfocused;
  return (
    <View
      style={{
        width: 44,
        height: 28,
        borderRadius: 14,
        backgroundColor: focused ? colors.border : "transparent",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <MaterialCommunityIcons name={name} size={22} color={color} />
    </View>
  );
}

function resetTabToRoot(
  navigation: any,
  tabName: string,
  rootScreen: string,
) {
  const state = navigation.getState();
  const currentTabName = state.routes[state.index]?.name;
  const tabRoute = state.routes.find((route: any) => route.name === tabName);
  const nestedState = tabRoute?.state as
    | { key?: string; index?: number; routes?: Array<{ name: string }> }
    | undefined;
  const activeNestedRouteName =
    nestedState?.routes?.[nestedState.index ?? 0]?.name;

  const isAlreadyOnRoot =
    currentTabName === tabName &&
    activeNestedRouteName === rootScreen;

  if (isAlreadyOnRoot) {
    return;
  }

  if (nestedState?.key) {
    navigation.dispatch({
      ...CommonActions.reset({
        index: 0,
        routes: [{ name: rootScreen }],
      }),
      target: nestedState.key,
    });
  }

  navigation.dispatch(
    CommonActions.navigate({
      name: tabName,
      params: { screen: rootScreen },
      merge: false,
    } as any),
  );
}

export function EmployeeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.sageDark,
        tabBarInactiveTintColor: colors.inkPale,
        tabBarStyle: {
          backgroundColor: colors.warmWhite,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: 4,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: "DMSans_500Medium",
          fontSize: 11,
        },
        tabBarIcon: ({ focused, color }) => (
          <TabIcon routeName={route.name} focused={focused} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Acasă" component={HomeEmployeeScreen} />
      <Tab.Screen
        name="Animale"
        component={AnimalsStack}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            resetTabToRoot(navigation, "Animale", "AnimalsList");
          },
        })}
      />
      <Tab.Screen
        name="Resurse"
        component={ResourcesStack}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            resetTabToRoot(navigation, "Resurse", "ResourcesHub");
          },
        })}
      />
      <Tab.Screen
        name="Sarcini"
        component={TasksStack}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            resetTabToRoot(navigation, "Sarcini", "TasksList");
          },
        })}
      />
      <Tab.Screen
        name="Profil"
        component={ProfileStack}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            resetTabToRoot(navigation, "Profil", "Profile");
          },
        })}
      />
    </Tab.Navigator>
  );
}
