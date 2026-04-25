import { Stack } from "expo-router";

const MainRootLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="fund" options={{ headerShown: false }} />
      <Stack.Screen name="topup" options={{ headerShown: false }} />
    </Stack>
  );
};

export default MainRootLayout;
