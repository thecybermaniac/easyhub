import { Stack } from "expo-router";

const SignUpLayout = () => {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="verify-phoneNumber"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="complete-sign-up" options={{ headerShown: false }} />
    </Stack>
  );
};

export default SignUpLayout;
