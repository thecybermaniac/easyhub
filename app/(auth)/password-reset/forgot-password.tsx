import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Text as RText } from "@/components/ui/text";
import usePasswordResetStore from "@/store/password-reset";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ForgotPassword = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [email, setEmail] = useState("");
  const { setEmail: setUserEmail } = usePasswordResetStore();

  function handleReset() {
    if (!email) return;

    setUserEmail(email);
    router.push("/(auth)/password-reset/verify-email");
  }

  return (
    <SafeAreaView className="bg-background dark:bg-background-dark h-full">
      <ScrollView keyboardShouldPersistTaps="handled">
        <Button
          variant="ghost"
          size="icon"
          className="mx-3 mt-4"
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={20}
            color={isDarkMode ? "white" : "black"}
          />
        </Button>
        <View className="py-6 px-5">
          <Text className="text-3xl font-IBMPlexSansSemiBold dark:text-primary-foreground">
            Password Reset
          </Text>
          <Text className="text-base font-PoppinsRegular text-foregroundMuted dark:text-primary-foreground/50 mt-1">
            Enter your account email to reset your password
          </Text>

          <View className="mt-10">
            <View className="relative">
              <Ionicons
                name="mail"
                size={20}
                className="absolute z-10 top-3.5 left-3"
                color={isDarkMode ? "white" : "black"}
              />
              <Separator
                orientation="vertical"
                className="absolute z-10 top-3 left-12 h-6"
              />
              <Input
                key={colorScheme}
                placeholder="Enter your email"
                maxLength={50}
                className="pl-16"
                placeholderPosition="md"
                value={email}
                onChange={(e) => setEmail(e.nativeEvent.text)}
              />
            </View>
            <Button
              size="lg"
              className="mt-10"
              disabled={!email}
              onPress={handleReset}
            >
              <RText className="font-PoppinsSemiBold">Reset Password</RText>
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ForgotPassword;
