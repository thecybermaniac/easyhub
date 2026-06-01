import { ClerkProvider } from "@clerk/expo";
import { PortalHost } from "@rn-primitives/portal";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import "react-native-reanimated";
import "../global.css";

import InitialAuthCheck from "@/constants/initial-auth-check";
import { ToastProvider } from "@/constants/toast/ToastContext";
import { tokenCache } from "@/lib/auth";
import { useUserStore } from "@/store/user-store";
import { useColorScheme } from "nativewind";
import { useCallback, useEffect } from "react";
import { StatusBar } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export const unstable_settings = {
  anchor: "(tabs)",
};

// Prevent auto-hide
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;
  const { user } = useUserStore();
  const { colorScheme, setColorScheme } = useColorScheme();

  const [fontsLoaded] = useFonts({
    // IBM Plex Sans
    "IBMPlexSans-Regular": require("../assets/fonts/ibm-plex-sans/IBMPlexSans-Regular.ttf"),
    "IBMPlexSans-Medium": require("../assets/fonts/ibm-plex-sans/IBMPlexSans-Medium.ttf"),
    "IBMPlexSans-SemiBold": require("../assets/fonts/ibm-plex-sans/IBMPlexSans-SemiBold.ttf"),
    "IBMPlexSans-Bold": require("../assets/fonts/ibm-plex-sans/IBMPlexSans-Bold.ttf"),

    // Poppins
    "Poppins-Regular": require("../assets/fonts/poppins/Poppins-Regular.ttf"),
    "Poppins-Medium": require("../assets/fonts/poppins/Poppins-Medium.ttf"),
    "Poppins-SemiBold": require("../assets/fonts/poppins/Poppins-SemiBold.ttf"),
    "Poppins-Bold": require("../assets/fonts/poppins/Poppins-Bold.ttf"),

    // Roboto
    "Roboto-Regular": require("../assets/fonts/roboto/Roboto-Regular.ttf"),
    "Roboto-Medium": require("../assets/fonts/roboto/Roboto-Medium.ttf"),
    "Roboto-SemiBold": require("../assets/fonts/roboto/Roboto-SemiBold.ttf"),
    "Roboto-Bold": require("../assets/fonts/roboto/Roboto-Bold.ttf"),
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    onLayoutRootView();
  }, [onLayoutRootView]);

  useEffect(() => {
    if (user?.settings?.darkMode !== undefined) {
      setColorScheme(user.settings.darkMode ? "dark" : "light");
    }
  }, [user?.settings?.darkMode]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ToastProvider>
        <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
          <InitialAuthCheck />
          <Stack
            screenOptions={{
              contentStyle: {
                backgroundColor: colorScheme === "dark" ? "black" : "white",
              },
              animation: "fade",
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(root)" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          </Stack>
        </ClerkProvider>
        <StatusBar
          barStyle={colorScheme === "dark" ? "light-content" : "dark-content"}
          translucent={false}
        />
        <PortalHost />
      </ToastProvider>
    </GestureHandlerRootView>
  );
}
