import { Stack } from "expo-router";

const PasswordResetLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
      <Stack.Screen name="verify-email" options={{ headerShown: false }} />
      <Stack.Screen
        name="create-new-password"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="reset-success" options={{ headerShown: false }} />
    </Stack>
  );
};

export default PasswordResetLayout;
