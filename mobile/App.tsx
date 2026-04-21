import React, { useEffect, useRef } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { setupListeners } from "@reduxjs/toolkit/query";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { useFonts } from "expo-font";
import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
} from "@expo-google-fonts/dm-sans";
import {
  Fraunces_300Light,
  Fraunces_300Light_Italic,
  Fraunces_400Regular,
} from "@expo-google-fonts/fraunces";
import { ActivityIndicator, View } from "react-native";
import { Provider } from "react-redux";
import { store } from "./src/store/store";
import { getAccessToken, removeAccessToken } from "./src/features/auth/authStorage";
import { setCredentials, clearCredentials, setHydrated } from "./src/features/auth/authSlice";
import { mapMeToAuthUser } from "./src/features/auth/authMappers";
import { API_BASE_URL } from "./src/constants/config";
import { NotificationsRuntime } from "./src/features/notifications/NotificationsRuntime";
import { OfflineSyncProvider } from "./src/features/sync/OfflineSyncProvider";

function AppBootstrap() {
  useEffect(() => {
    const bootstrap = async () => {
      try {
        const token = await getAccessToken();

        if (!token) {
          store.dispatch(setHydrated(true));
          return;
        }

        const response = await fetch(`${API_BASE_URL}/users/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          await removeAccessToken();
          store.dispatch(clearCredentials());
          store.dispatch(setHydrated(true));
          return;
        }

        const me = await response.json();
        const user = mapMeToAuthUser(me);

        store.dispatch(
          setCredentials({
            accessToken: token,
            user,
          })
        );
      } catch (error) {
        await removeAccessToken();
        store.dispatch(clearCredentials());
      } finally {
        store.dispatch(setHydrated(true));
      }
    };

    bootstrap();
  }, []);

  return <RootNavigator />;
}

export default function App() {
  const navigationRef = useRef<any>(null);

  useEffect(() => {
    const cleanup = setupListeners(store.dispatch);
    return cleanup;
  }, []);

  const [loaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    Fraunces_300Light,
    Fraunces_300Light_Italic,
    Fraunces_400Regular,
  });

  if (!loaded) return <View />;

  return (
    <Provider store={store}>
      <OfflineSyncProvider>
        <NavigationContainer ref={navigationRef}>
          <NotificationsRuntime navigationRef={navigationRef} />
          <AppBootstrap />
        </NavigationContainer>
      </OfflineSyncProvider>
    </Provider>
  );
}