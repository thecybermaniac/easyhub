import { Stack } from "expo-router";

const MainRootLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="fund" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="paystack/index" options={{ headerShown: false }} />
      <Stack.Screen name="paystack/status" options={{ headerShown: false }} />
      <Stack.Screen name="services/index" options={{ headerShown: false }} />
      <Stack.Screen name="services/status" options={{ headerShown: false }} />
      <Stack.Screen name="services/summary" options={{ headerShown: false }} />
      <Stack.Screen name="settings" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
      <Stack.Screen name="notifications" options={{ headerShown: false }} />
    </Stack>
  );
};

export default MainRootLayout;
