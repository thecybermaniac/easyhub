import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import { Button } from "@/components/ui/button";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { MailIcon } from "lucide-react-native";
import React, { useState } from "react";
import { ScrollView, Text, useColorScheme, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ForgotPassword = () => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";
  const [email, setEmail] = useState("");

  // function handleReset() {
  //   if (!email) return;

  //   setUserEmail(email);
  //   router.push("/(auth)/password-reset/verify-email");
  // }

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
          <Text className="text-3xl font-IBMPlexSansSemiBold text-foreground-dark">
            Password Reset
          </Text>
          <Text className="text-sm font-PoppinsRegular text-foreground-muted-dark dark:text-primary-foreground/50 mt-1">
            Enter your account email to reset your password
          </Text>

          <View className="mt-10">
            <CustomInput
              label="Email Address"
              value={email}
              placeholder="Enter your email address"
              icon={MailIcon}
              keyboardType="email-address"
              maxLength={6}
              onChangeText={(text) => setEmail(text)}
            />

            <CustomButton
              disabled={!email}
              onPress={() => {}}
              label="Reset Password"
              containerClassName="mt-6 bg-[#065f46] rounded"
              textClassName="text-white"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ForgotPassword;
